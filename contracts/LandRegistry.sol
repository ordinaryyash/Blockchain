// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title LandRegistry
 * @dev A decentralized land registry system with government authority approval
 * @notice Beginner-friendly blockchain project for learning Ethereum development
 */
contract LandRegistry {

    // ─────────────────────────────────────────────
    //  DATA STRUCTURES
    // ─────────────────────────────────────────────

    /// @dev Represents a piece of land on the registry
    struct Land {
        uint256 landId;           // Unique identifier for the land
        string location;          // Physical location / address description
        uint256 area;             // Area in square meters
        address owner;            // Current owner's Ethereum address
        bool isRegistered;        // Prevents duplicate registrations
        bool isApproved;          // Government authority must approve before transfer
        address[] ownershipHistory; // Full trail of past owners
    }

    // ─────────────────────────────────────────────
    //  STATE VARIABLES
    // ─────────────────────────────────────────────

    /// @dev The deployer of the contract becomes the government authority
    address public governmentAuthority;

    /// @dev Maps land ID → Land struct
    mapping(uint256 => Land) private lands;

    /// @dev All registered land IDs (for enumeration)
    uint256[] public allLandIds;

    // ─────────────────────────────────────────────
    //  EVENTS
    // ─────────────────────────────────────────────

    /// @notice Emitted when a new land parcel is registered
    event LandRegistered(
        uint256 indexed landId,
        string location,
        uint256 area,
        address indexed owner
    );

    /// @notice Emitted when the government approves a land registration
    event LandApproved(uint256 indexed landId, address indexed approvedBy);

    /// @notice Emitted when ownership is transferred
    event LandTransferred(
        uint256 indexed landId,
        address indexed previousOwner,
        address indexed newOwner
    );

    // ─────────────────────────────────────────────
    //  MODIFIERS
    // ─────────────────────────────────────────────

    /// @dev Restricts a function to the government authority only
    modifier onlyGovernment() {
        require(
            msg.sender == governmentAuthority,
            "LandRegistry: Caller is not the government authority"
        );
        _;
    }

    /// @dev Restricts a function to the current owner of the land
    modifier onlyOwner(uint256 _landId) {
        require(
            lands[_landId].isRegistered,
            "LandRegistry: Land does not exist"
        );
        require(
            msg.sender == lands[_landId].owner,
            "LandRegistry: Caller is not the land owner"
        );
        _;
    }

    /// @dev Ensures the land exists
    modifier landExists(uint256 _landId) {
        require(
            lands[_landId].isRegistered,
            "LandRegistry: Land does not exist"
        );
        _;
    }

    // ─────────────────────────────────────────────
    //  CONSTRUCTOR
    // ─────────────────────────────────────────────

    /**
     * @dev Sets the deployer as the government authority
     */
    constructor() {
        governmentAuthority = msg.sender;
    }

    // ─────────────────────────────────────────────
    //  CORE FUNCTIONS
    // ─────────────────────────────────────────────

    /**
     * @notice Register a new land parcel
     * @dev Land ID must be unique; caller becomes the initial owner
     * @param _landId    Unique numeric ID for the land parcel
     * @param _location  Physical location / address string
     * @param _area      Area in square meters (must be > 0)
     */
    function registerLand(
        uint256 _landId,
        string memory _location,
        uint256 _area
    ) external {
        require(_landId > 0, "LandRegistry: Land ID must be greater than zero");
        require(!lands[_landId].isRegistered, "LandRegistry: Land ID already registered");
        require(bytes(_location).length > 0, "LandRegistry: Location cannot be empty");
        require(_area > 0, "LandRegistry: Area must be greater than zero");

        // Initialise the land struct
        Land storage newLand = lands[_landId];
        newLand.landId = _landId;
        newLand.location = _location;
        newLand.area = _area;
        newLand.owner = msg.sender;
        newLand.isRegistered = true;
        newLand.isApproved = false; // Pending government approval

        // Record the first owner in the history trail
        newLand.ownershipHistory.push(msg.sender);

        // Track the ID globally
        allLandIds.push(_landId);

        emit LandRegistered(_landId, _location, _area, msg.sender);
    }

    /**
     * @notice Government authority approves a registered land parcel
     * @dev Only the government authority can call this
     * @param _landId  The land to approve
     */
    function approveLand(uint256 _landId)
        external
        onlyGovernment
        landExists(_landId)
    {
        require(
            !lands[_landId].isApproved,
            "LandRegistry: Land already approved"
        );

        lands[_landId].isApproved = true;

        emit LandApproved(_landId, msg.sender);
    }

    /**
     * @notice Transfer ownership of an approved land parcel
     * @dev Only the current owner can transfer; land must be government-approved
     * @param _landId    ID of the land to transfer
     * @param _newOwner  Ethereum address of the new owner
     */
    function transferLand(uint256 _landId, address _newOwner)
        external
        onlyOwner(_landId)
    {
        require(
            lands[_landId].isApproved,
            "LandRegistry: Land must be approved by government before transfer"
        );
        require(
            _newOwner != address(0),
            "LandRegistry: New owner cannot be the zero address"
        );
        require(
            _newOwner != msg.sender,
            "LandRegistry: Cannot transfer land to yourself"
        );

        address previousOwner = lands[_landId].owner;

        // Update ownership
        lands[_landId].owner = _newOwner;

        // Append to ownership history trail
        lands[_landId].ownershipHistory.push(_newOwner);

        emit LandTransferred(_landId, previousOwner, _newOwner);
    }

    // ─────────────────────────────────────────────
    //  VIEW / QUERY FUNCTIONS
    // ─────────────────────────────────────────────

    /**
     * @notice Fetch all details for a specific land parcel
     * @param _landId  The land ID to look up
     * @return landId           The land's unique ID
     * @return location         Physical location string
     * @return area             Area in square meters
     * @return owner            Current owner address
     * @return isApproved       Whether government has approved it
     * @return ownershipHistory Array of all previous and current owners
     */
    function getLand(uint256 _landId)
        external
        view
        landExists(_landId)
        returns (
            uint256 landId,
            string memory location,
            uint256 area,
            address owner,
            bool isApproved,
            address[] memory ownershipHistory
        )
    {
        Land storage land = lands[_landId];
        return (
            land.landId,
            land.location,
            land.area,
            land.owner,
            land.isApproved,
            land.ownershipHistory
        );
    }

    /**
     * @notice Returns an array of all registered land IDs
     */
    function getAllLandIds() external view returns (uint256[] memory) {
        return allLandIds;
    }

    /**
     * @notice Quick check whether a land ID exists
     * @param _landId  The land ID to query
     */
    function isLandRegistered(uint256 _landId) external view returns (bool) {
        return lands[_landId].isRegistered;
    }
}
