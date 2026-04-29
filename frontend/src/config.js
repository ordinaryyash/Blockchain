// frontend/src/config.js
// ─────────────────────────────────────────────────────────────────────────────
//  🔧 CONFIGURATION — Update CONTRACT_ADDRESS after deployment
// ─────────────────────────────────────────────────────────────────────────────

// ⚠️  Replace this with the address printed after running: npx hardhat run scripts/deploy.js
export const CONTRACT_ADDRESS = "0x33Be1C6a596880c7E439C820234d6Be6A25a7326";
// Full ABI extracted from the compiled contract artifact
export const CONTRACT_ABI = [
  // ── Events ────────────────────────────────────
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true,  "name": "landId",   "type": "uint256" },
      { "indexed": false, "name": "location", "type": "string"  },
      { "indexed": false, "name": "area",     "type": "uint256" },
      { "indexed": true,  "name": "owner",    "type": "address" }
    ],
    "name": "LandRegistered",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "name": "landId",     "type": "uint256" },
      { "indexed": true, "name": "approvedBy", "type": "address" }
    ],
    "name": "LandApproved",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "name": "landId",        "type": "uint256" },
      { "indexed": true, "name": "previousOwner", "type": "address" },
      { "indexed": true, "name": "newOwner",       "type": "address" }
    ],
    "name": "LandTransferred",
    "type": "event"
  },

  // ── State-changing functions ───────────────────
  {
    "inputs": [
      { "name": "_landId",   "type": "uint256" },
      { "name": "_location", "type": "string"  },
      { "name": "_area",     "type": "uint256" }
    ],
    "name": "registerLand",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{ "name": "_landId", "type": "uint256" }],
    "name": "approveLand",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "name": "_landId",   "type": "uint256" },
      { "name": "_newOwner", "type": "address" }
    ],
    "name": "transferLand",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },

  // ── View / query functions ─────────────────────
  {
    "inputs": [{ "name": "_landId", "type": "uint256" }],
    "name": "getLand",
    "outputs": [
      { "name": "landId",           "type": "uint256"   },
      { "name": "location",         "type": "string"    },
      { "name": "area",             "type": "uint256"   },
      { "name": "owner",            "type": "address"   },
      { "name": "isApproved",       "type": "bool"      },
      { "name": "ownershipHistory", "type": "address[]" }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getAllLandIds",
    "outputs": [{ "name": "", "type": "uint256[]" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "name": "_landId", "type": "uint256" }],
    "name": "isLandRegistered",
    "outputs": [{ "name": "", "type": "bool" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "governmentAuthority",
    "outputs": [{ "name": "", "type": "address" }],
    "stateMutability": "view",
    "type": "function"
  }
];
