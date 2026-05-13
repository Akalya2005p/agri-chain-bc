// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract AgriChain {
    enum Role { None, Farmer, Distributor, Retailer, Consumer, Admin }
    enum BatchStatus { Created, WithDistributor, WithRetailer, Sold }
    enum OrderStatus { Pending, Accepted, Shipped, Delivered, Cancelled }

    // Split into two structs to avoid stack too deep
    struct BatchInfo {
        uint256 batchId;
        string cropType;
        string harvestDate;
        uint256 quantity;
        BatchStatus status;
        uint256 createdAt;
    }

    struct BatchPricing {
        uint256 farmerPrice;
        uint256 distributorPrice;
        uint256 retailerPrice;
        address farmer;
        address distributor;
        address retailer;
        address currentOwner;
    }

    struct OwnershipRecord {
        address from;
        address to;
        uint256 price;
        uint256 timestamp;
        string transferNote;
    }

    struct Order {
        uint256 orderId;
        uint256 batchId;
        address consumer;
        address retailer;
        uint256 quantity;
        uint256 totalPrice;
        OrderStatus status;
        uint256 createdAt;
    }

    uint256 public batchCounter;
    uint256 public orderCounter;

    mapping(uint256 => BatchInfo) public batchInfo;
    mapping(uint256 => BatchPricing) public batchPricing;
    mapping(uint256 => OwnershipRecord[]) public ownershipHistory;
    mapping(uint256 => Order) public orders;
    mapping(address => Role) public userRoles;
    mapping(uint256 => bool) public batchExists;

    event BatchCreated(uint256 indexed batchId, address indexed farmer, string cropType, uint256 timestamp);
    event OwnershipTransferred(uint256 indexed batchId, address indexed from, address indexed to, uint256 price, uint256 timestamp);
    event OrderCreated(uint256 indexed orderId, uint256 indexed batchId, address indexed consumer, uint256 timestamp);
    event OrderStatusUpdated(uint256 indexed orderId, OrderStatus status, uint256 timestamp);

    modifier onlyRole(Role role) {
        require(userRoles[msg.sender] == role, "Unauthorized role");
        _;
    }

    modifier batchMustExist(uint256 batchId) {
        require(batchExists[batchId], "Batch does not exist");
        _;
    }

    function registerUser(address user, Role role) external {
        require(role != Role.None, "Invalid role");
        userRoles[user] = role;
    }

    function createBatch(
        string memory cropType,
        string memory harvestDate,
        uint256 quantity,
        uint256 price,
        string memory /*metadata*/
    ) external onlyRole(Role.Farmer) returns (uint256) {
        batchCounter++;
        uint256 newId = batchCounter;

        batchInfo[newId] = BatchInfo({
            batchId: newId,
            cropType: cropType,
            harvestDate: harvestDate,
            quantity: quantity,
            status: BatchStatus.Created,
            createdAt: block.timestamp
        });

        batchPricing[newId] = BatchPricing({
            farmerPrice: price,
            distributorPrice: 0,
            retailerPrice: 0,
            farmer: msg.sender,
            distributor: address(0),
            retailer: address(0),
            currentOwner: msg.sender
        });

        batchExists[newId] = true;

        ownershipHistory[newId].push(OwnershipRecord({
            from: address(0),
            to: msg.sender,
            price: price,
            timestamp: block.timestamp,
            transferNote: "Batch created by farmer"
        }));

        emit BatchCreated(newId, msg.sender, cropType, block.timestamp);
        return newId;
    }

    function transferToDistributor(
        uint256 batchId,
        address distributor,
        string memory note
    ) external onlyRole(Role.Farmer) batchMustExist(batchId) {
        require(batchPricing[batchId].farmer == msg.sender, "Not your batch");
        require(batchInfo[batchId].status == BatchStatus.Created, "Invalid status");
        require(userRoles[distributor] == Role.Distributor, "Must be distributor");

        batchPricing[batchId].distributor = distributor;
        batchPricing[batchId].currentOwner = distributor;
        batchInfo[batchId].status = BatchStatus.WithDistributor;

        uint256 price = batchPricing[batchId].farmerPrice;
        ownershipHistory[batchId].push(OwnershipRecord({
            from: msg.sender,
            to: distributor,
            price: price,
            timestamp: block.timestamp,
            transferNote: note
        }));

        emit OwnershipTransferred(batchId, msg.sender, distributor, price, block.timestamp);
    }

    function transferToRetailer(
        uint256 batchId,
        address retailer,
        uint256 distributorPrice,
        string memory note
    ) external onlyRole(Role.Distributor) batchMustExist(batchId) {
        require(batchPricing[batchId].distributor == msg.sender, "Not your batch");
        require(batchInfo[batchId].status == BatchStatus.WithDistributor, "Invalid status");
        require(userRoles[retailer] == Role.Retailer, "Must be retailer");

        batchPricing[batchId].retailer = retailer;
        batchPricing[batchId].currentOwner = retailer;
        batchPricing[batchId].distributorPrice = distributorPrice;
        batchInfo[batchId].status = BatchStatus.WithRetailer;

        ownershipHistory[batchId].push(OwnershipRecord({
            from: msg.sender,
            to: retailer,
            price: distributorPrice,
            timestamp: block.timestamp,
            transferNote: note
        }));

        emit OwnershipTransferred(batchId, msg.sender, retailer, distributorPrice, block.timestamp);
    }

    function setRetailerPrice(uint256 batchId, uint256 price) external onlyRole(Role.Retailer) batchMustExist(batchId) {
        require(batchPricing[batchId].retailer == msg.sender, "Not your batch");
        require(batchInfo[batchId].status == BatchStatus.WithRetailer, "Invalid status");
        batchPricing[batchId].retailerPrice = price;
    }

    function createOrder(uint256 batchId, uint256 quantity) external onlyRole(Role.Consumer) batchMustExist(batchId) returns (uint256) {
        require(batchInfo[batchId].status == BatchStatus.WithRetailer, "Not available");
        require(quantity <= batchInfo[batchId].quantity, "Insufficient quantity");

        orderCounter++;
        uint256 newOrderId = orderCounter;

        orders[newOrderId] = Order({
            orderId: newOrderId,
            batchId: batchId,
            consumer: msg.sender,
            retailer: batchPricing[batchId].retailer,
            quantity: quantity,
            totalPrice: quantity * batchPricing[batchId].retailerPrice,
            status: OrderStatus.Pending,
            createdAt: block.timestamp
        });

        emit OrderCreated(newOrderId, batchId, msg.sender, block.timestamp);
        return newOrderId;
    }

    function updateOrderStatus(uint256 orderId, OrderStatus newStatus) external {
        Order storage order = orders[orderId];
        if (newStatus == OrderStatus.Accepted || newStatus == OrderStatus.Shipped) {
            require(userRoles[msg.sender] == Role.Retailer, "Only retailer");
            require(order.retailer == msg.sender, "Not your order");
        } else if (newStatus == OrderStatus.Delivered) {
            require(userRoles[msg.sender] == Role.Consumer, "Only consumer");
            require(order.consumer == msg.sender, "Not your order");
        }
        order.status = newStatus;
        emit OrderStatusUpdated(orderId, newStatus, block.timestamp);
    }

    function getBatchInfo(uint256 batchId) external view returns (BatchInfo memory) {
        return batchInfo[batchId];
    }

    function getBatchPricing(uint256 batchId) external view returns (BatchPricing memory) {
        return batchPricing[batchId];
    }

    function getOwnershipHistory(uint256 batchId) external view returns (OwnershipRecord[] memory) {
        return ownershipHistory[batchId];
    }

    function getOrder(uint256 orderId) external view returns (Order memory) {
        return orders[orderId];
    }

    function getUserRole(address user) external view returns (Role) {
        return userRoles[user];
    }
}
