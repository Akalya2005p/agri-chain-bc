// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title AgriChain - Agricultural Produce Tracking Smart Contract
 * @dev Tracks produce batches from farmer to consumer on Ethereum blockchain
 */
contract AgriChain {
    
    enum Role { Farmer, Distributor, Retailer, Consumer }
    enum BatchStatus { WithFarmer, WithDistributor, WithRetailer, Sold }

    struct OwnershipRecord {
        address owner;
        Role ownerRole;
        uint256 price;
        uint256 timestamp;
        string action; // "CREATED", "TRANSFERRED", "RECEIVED"
    }

    struct Batch {
        string batchId;
        string cropType;
        uint256 harvestDate;
        uint256 quantity;
        address farmer;
        address currentOwner;
        Role currentOwnerRole;
        uint256 currentPrice;
        BatchStatus status;
        bool exists;
        uint256 createdAt;
    }

    // Storage
    mapping(string => Batch) public batches;
    mapping(string => OwnershipRecord[]) public ownershipHistory;
    mapping(address => string[]) public userBatches;
    string[] public allBatchIds;

    // Events
    event BatchCreated(string indexed batchId, address indexed farmer, string cropType, uint256 price, uint256 timestamp);
    event OwnershipTransferred(string indexed batchId, address indexed from, address indexed to, uint256 price, uint256 timestamp);
    event BatchSold(string indexed batchId, address indexed retailer, uint256 price, uint256 timestamp);

    // Modifiers
    modifier batchExists(string memory batchId) {
        require(batches[batchId].exists, "Batch does not exist");
        _;
    }

    modifier onlyCurrentOwner(string memory batchId) {
        require(batches[batchId].currentOwner == msg.sender, "Not the current owner");
        _;
    }

    /**
     * @dev Farmer creates a new produce batch
     */
    function createBatch(
        string memory batchId,
        string memory cropType,
        uint256 harvestDate,
        uint256 quantity,
        uint256 initialPrice
    ) external {
        require(!batches[batchId].exists, "Batch ID already exists");
        require(bytes(cropType).length > 0, "Crop type required");
        require(quantity > 0, "Quantity must be > 0");
        require(initialPrice > 0, "Price must be > 0");

        batches[batchId] = Batch({
            batchId: batchId,
            cropType: cropType,
            harvestDate: harvestDate,
            quantity: quantity,
            farmer: msg.sender,
            currentOwner: msg.sender,
            currentOwnerRole: Role.Farmer,
            currentPrice: initialPrice,
            status: BatchStatus.WithFarmer,
            exists: true,
            createdAt: block.timestamp
        });

        ownershipHistory[batchId].push(OwnershipRecord({
            owner: msg.sender,
            ownerRole: Role.Farmer,
            price: initialPrice,
            timestamp: block.timestamp,
            action: "CREATED"
        }));

        userBatches[msg.sender].push(batchId);
        allBatchIds.push(batchId);

        emit BatchCreated(batchId, msg.sender, cropType, initialPrice, block.timestamp);
    }

    /**
     * @dev Transfer batch ownership (Farmer->Distributor or Distributor->Retailer)
     */
    function transferOwnership(
        string memory batchId,
        address newOwner,
        Role newOwnerRole,
        uint256 newPrice
    ) external batchExists(batchId) onlyCurrentOwner(batchId) {
        Batch storage batch = batches[batchId];
        require(newOwner != address(0), "Invalid address");
        require(newPrice > 0, "Price must be > 0");

        // Validate transfer direction
        if (batch.currentOwnerRole == Role.Farmer) {
            require(newOwnerRole == Role.Distributor, "Farmer can only transfer to Distributor");
            batch.status = BatchStatus.WithDistributor;
        } else if (batch.currentOwnerRole == Role.Distributor) {
            require(newOwnerRole == Role.Retailer, "Distributor can only transfer to Retailer");
            batch.status = BatchStatus.WithRetailer;
        } else {
            revert("Invalid transfer");
        }

        address previousOwner = batch.currentOwner;
        batch.currentOwner = newOwner;
        batch.currentOwnerRole = newOwnerRole;
        batch.currentPrice = newPrice;

        ownershipHistory[batchId].push(OwnershipRecord({
            owner: newOwner,
            ownerRole: newOwnerRole,
            price: newPrice,
            timestamp: block.timestamp,
            action: "TRANSFERRED"
        }));

        userBatches[newOwner].push(batchId);

        emit OwnershipTransferred(batchId, previousOwner, newOwner, newPrice, block.timestamp);
    }

    /**
     * @dev Retailer marks batch as sold to consumer
     */
    function markAsSold(string memory batchId) external batchExists(batchId) onlyCurrentOwner(batchId) {
        Batch storage batch = batches[batchId];
        require(batch.currentOwnerRole == Role.Retailer, "Only retailer can mark as sold");
        batch.status = BatchStatus.Sold;
        emit BatchSold(batchId, msg.sender, batch.currentPrice, block.timestamp);
    }

    /**
     * @dev Get batch details
     */
    function getBatch(string memory batchId) external view batchExists(batchId) returns (Batch memory) {
        return batches[batchId];
    }

    /**
     * @dev Get ownership history for a batch
     */
    function getOwnershipHistory(string memory batchId) external view batchExists(batchId) returns (OwnershipRecord[] memory) {
        return ownershipHistory[batchId];
    }

    /**
     * @dev Get all batch IDs for a user
     */
    function getUserBatches(address user) external view returns (string[] memory) {
        return userBatches[user];
    }

    /**
     * @dev Get total number of batches
     */
    function getTotalBatches() external view returns (uint256) {
        return allBatchIds.length;
    }

    /**
     * @dev Verify batch authenticity - compare with off-chain data
     */
    function verifyBatch(
        string memory batchId,
        address expectedOwner,
        uint256 expectedPrice
    ) external view batchExists(batchId) returns (bool ownerMatch, bool priceMatch, bool isVerified) {
        Batch memory batch = batches[batchId];
        ownerMatch = batch.currentOwner == expectedOwner;
        priceMatch = batch.currentPrice == expectedPrice;
        isVerified = ownerMatch && priceMatch;
    }
}
