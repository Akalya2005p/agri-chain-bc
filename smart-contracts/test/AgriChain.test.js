const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("AgriChain", function () {
  let agriChain, farmer, distributor, retailer, consumer;

  beforeEach(async function () {
    [, farmer, distributor, retailer, consumer] = await ethers.getSigners();
    const AgriChain = await ethers.getContractFactory("AgriChain");
    agriChain = await AgriChain.deploy();
    await agriChain.registerUser(farmer.address, 1);
    await agriChain.registerUser(distributor.address, 2);
    await agriChain.registerUser(retailer.address, 3);
    await agriChain.registerUser(consumer.address, 4);
  });

  it("should create a batch", async function () {
    await agriChain.connect(farmer).createBatch("Tomatoes", "2024-01-01", 100, 4500, "{}");
    const batch = await agriChain.getBatch(1);
    expect(batch.cropType).to.equal("Tomatoes");
  });

  it("should transfer ownership through supply chain", async function () {
    await agriChain.connect(farmer).createBatch("Rice", "2024-01-01", 200, 3000, "{}");
    await agriChain.connect(farmer).transferToDistributor(1, distributor.address, "");
    await agriChain.connect(distributor).transferToRetailer(1, retailer.address, 3500, "");
    const batch = await agriChain.getBatch(1);
    expect(batch.currentOwner).to.equal(retailer.address);
    expect(Number(batch.status)).to.equal(2); // WithRetailer
  });

  it("should record full ownership history", async function () {
    await agriChain.connect(farmer).createBatch("Wheat", "2024-01-01", 500, 2000, "{}");
    await agriChain.connect(farmer).transferToDistributor(1, distributor.address, "Good harvest");
    const history = await agriChain.getOwnershipHistory(1);
    expect(history.length).to.equal(2);
  });
});
