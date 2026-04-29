// test/LandRegistry.test.js
// ─────────────────────────────────────────────────────────────────────────────
//  Comprehensive test suite for the LandRegistry smart contract
//  Run with:  npx hardhat test
// ─────────────────────────────────────────────────────────────────────────────

const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("LandRegistry", function () {
  let LandRegistry, landRegistry;
  let government, owner1, owner2, stranger;

  // Deploy a fresh contract before each test
  beforeEach(async function () {
    [government, owner1, owner2, stranger] = await ethers.getSigners();
    LandRegistry = await ethers.getContractFactory("LandRegistry");
    landRegistry = await LandRegistry.deploy();
    await landRegistry.waitForDeployment();
  });

  // ──────────────────────────────────────────────
  //  Deployment
  // ──────────────────────────────────────────────
  describe("Deployment", function () {
    it("Should set the deployer as government authority", async function () {
      expect(await landRegistry.governmentAuthority()).to.equal(government.address);
    });
  });

  // ──────────────────────────────────────────────
  //  registerLand
  // ──────────────────────────────────────────────
  describe("registerLand()", function () {
    it("Should register a new land parcel successfully", async function () {
      await expect(
        landRegistry.connect(owner1).registerLand(1, "123 Main Street, Delhi", 500)
      )
        .to.emit(landRegistry, "LandRegistered")
        .withArgs(1, "123 Main Street, Delhi", 500, owner1.address);

      const land = await landRegistry.getLand(1);
      expect(land.landId).to.equal(1);
      expect(land.location).to.equal("123 Main Street, Delhi");
      expect(land.area).to.equal(500);
      expect(land.owner).to.equal(owner1.address);
      expect(land.isApproved).to.equal(false);
      expect(land.ownershipHistory.length).to.equal(1);
      expect(land.ownershipHistory[0]).to.equal(owner1.address);
    });

    it("Should revert when registering a duplicate land ID", async function () {
      await landRegistry.connect(owner1).registerLand(1, "Location A", 200);
      await expect(
        landRegistry.connect(owner2).registerLand(1, "Location B", 300)
      ).to.be.revertedWith("LandRegistry: Land ID already registered");
    });

    it("Should revert when land ID is 0", async function () {
      await expect(
        landRegistry.connect(owner1).registerLand(0, "Location A", 200)
      ).to.be.revertedWith("LandRegistry: Land ID must be greater than zero");
    });

    it("Should revert when location is empty", async function () {
      await expect(
        landRegistry.connect(owner1).registerLand(1, "", 200)
      ).to.be.revertedWith("LandRegistry: Location cannot be empty");
    });

    it("Should revert when area is 0", async function () {
      await expect(
        landRegistry.connect(owner1).registerLand(1, "Location A", 0)
      ).to.be.revertedWith("LandRegistry: Area must be greater than zero");
    });
  });

  // ──────────────────────────────────────────────
  //  approveLand
  // ──────────────────────────────────────────────
  describe("approveLand()", function () {
    beforeEach(async function () {
      await landRegistry.connect(owner1).registerLand(1, "Plot 7, Sector 21", 750);
    });

    it("Should allow government to approve a registered land", async function () {
      await expect(landRegistry.connect(government).approveLand(1))
        .to.emit(landRegistry, "LandApproved")
        .withArgs(1, government.address);

      const land = await landRegistry.getLand(1);
      expect(land.isApproved).to.equal(true);
    });

    it("Should revert when a non-government address tries to approve", async function () {
      await expect(
        landRegistry.connect(stranger).approveLand(1)
      ).to.be.revertedWith("LandRegistry: Caller is not the government authority");
    });

    it("Should revert when approving an already approved land", async function () {
      await landRegistry.connect(government).approveLand(1);
      await expect(
        landRegistry.connect(government).approveLand(1)
      ).to.be.revertedWith("LandRegistry: Land already approved");
    });

    it("Should revert when approving a non-existent land", async function () {
      await expect(
        landRegistry.connect(government).approveLand(99)
      ).to.be.revertedWith("LandRegistry: Land does not exist");
    });
  });

  // ──────────────────────────────────────────────
  //  transferLand
  // ──────────────────────────────────────────────
  describe("transferLand()", function () {
    beforeEach(async function () {
      await landRegistry.connect(owner1).registerLand(1, "Plot 7, Sector 21", 750);
      await landRegistry.connect(government).approveLand(1);
    });

    it("Should transfer land and update ownership history", async function () {
      await expect(
        landRegistry.connect(owner1).transferLand(1, owner2.address)
      )
        .to.emit(landRegistry, "LandTransferred")
        .withArgs(1, owner1.address, owner2.address);

      const land = await landRegistry.getLand(1);
      expect(land.owner).to.equal(owner2.address);
      expect(land.ownershipHistory.length).to.equal(2);
      expect(land.ownershipHistory[1]).to.equal(owner2.address);
    });

    it("Should allow chained transfers and grow history correctly", async function () {
      await landRegistry.connect(owner1).transferLand(1, owner2.address);
      await landRegistry.connect(owner2).transferLand(1, stranger.address);

      const land = await landRegistry.getLand(1);
      expect(land.owner).to.equal(stranger.address);
      expect(land.ownershipHistory.length).to.equal(3);
    });

    it("Should revert when a non-owner tries to transfer", async function () {
      await expect(
        landRegistry.connect(stranger).transferLand(1, owner2.address)
      ).to.be.revertedWith("LandRegistry: Caller is not the land owner");
    });

    it("Should revert when land is not approved", async function () {
      await landRegistry.connect(owner1).registerLand(2, "Unapproved Plot", 100);
      await expect(
        landRegistry.connect(owner1).transferLand(2, owner2.address)
      ).to.be.revertedWith(
        "LandRegistry: Land must be approved by government before transfer"
      );
    });

    it("Should revert when transferring to zero address", async function () {
      await expect(
        landRegistry.connect(owner1).transferLand(1, ethers.ZeroAddress)
      ).to.be.revertedWith("LandRegistry: New owner cannot be the zero address");
    });

    it("Should revert when transferring to yourself", async function () {
      await expect(
        landRegistry.connect(owner1).transferLand(1, owner1.address)
      ).to.be.revertedWith("LandRegistry: Cannot transfer land to yourself");
    });
  });

  // ──────────────────────────────────────────────
  //  getAllLandIds / isLandRegistered
  // ──────────────────────────────────────────────
  describe("Utility functions", function () {
    it("Should return all registered land IDs", async function () {
      await landRegistry.connect(owner1).registerLand(10, "Plot A", 100);
      await landRegistry.connect(owner1).registerLand(20, "Plot B", 200);
      await landRegistry.connect(owner2).registerLand(30, "Plot C", 300);

      const ids = await landRegistry.getAllLandIds();
      expect(ids.map(Number)).to.deep.equal([10, 20, 30]);
    });

    it("Should correctly report registration status", async function () {
      expect(await landRegistry.isLandRegistered(1)).to.equal(false);
      await landRegistry.connect(owner1).registerLand(1, "Some Location", 500);
      expect(await landRegistry.isLandRegistered(1)).to.equal(true);
    });
  });
});
