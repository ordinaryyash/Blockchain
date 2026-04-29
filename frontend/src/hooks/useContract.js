// frontend/src/hooks/useContract.js

import { useState, useEffect, useCallback } from "react";
import { ethers } from "ethers";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "../config";

export function useContract() {
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [contract, setContract] = useState(null);
  const [account, setAccount] = useState(null);
  const [isGovernment, setIsGovernment] = useState(false);
  const [txStatus, setTxStatus] = useState({ msg: "", type: "" });

  const setStatus = (msg, type = "loading") => setTxStatus({ msg, type });
  const clearStatus = () => setTxStatus({ msg: "", type: "" });

  // ✅ CONNECT WALLET (FIXED)
  const connectWallet = useCallback(async () => {
    if (!window.ethereum) {
      setStatus("MetaMask not detected. Please install it first.", "error");
      return;
    }

    try {
      setStatus("Connecting wallet...", "loading");

      // 🔥 FORCE Sepolia network
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: "0xaa36a7" }], // Sepolia
      });

      const _provider = new ethers.BrowserProvider(window.ethereum);
      await _provider.send("eth_requestAccounts", []);

      const network = await _provider.getNetwork();
      console.log("Connected chainId:", network.chainId);

      const _signer = await _provider.getSigner();
      const _account = await _signer.getAddress();

      const _contract = new ethers.Contract(
        CONTRACT_ADDRESS,
        CONTRACT_ABI,
        _signer
      );

      const govAddress = await _contract.governmentAuthority();
      const _isGov =
        _account.toLowerCase() === govAddress.toLowerCase();

      setProvider(_provider);
      setSigner(_signer);
      setContract(_contract);
      setAccount(_account);
      setIsGovernment(_isGov);

      setStatus(
        `Connected: ${_account.slice(0, 6)}...${_account.slice(-4)}`,
        "success"
      );
    } catch (err) {
      console.error(err);
      setStatus(`Connection failed: ${err.message}`, "error");
    }
  }, []);

  // Auto connect
  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.request({ method: "eth_accounts" }).then((accounts) => {
        if (accounts.length > 0) connectWallet();
      });

      window.ethereum.on("accountsChanged", () => connectWallet());
    }
  }, [connectWallet]);

  // Register
  const registerLand = async (landId, location, area) => {
    if (!contract) {
      setStatus("Please connect your wallet first.", "error");
      return;
    }
    try {
      setStatus("Sending registration transaction...", "loading");
      const tx = await contract.registerLand(Number(landId), location, Number(area));
      await tx.wait();
      setStatus(`✅ Land #${landId} registered successfully!`, "success");
    } catch (err) {
      setStatus(`❌ ${err.reason || err.message}`, "error");
    }
  };

  // Approve
  const approveLand = async (landId) => {
    if (!contract) {
      setStatus("Please connect your wallet first.", "error");
      return;
    }
    try {
      setStatus("Sending approval transaction...", "loading");
      const tx = await contract.approveLand(Number(landId));
      await tx.wait();
      setStatus(`✅ Land #${landId} approved successfully!`, "success");
    } catch (err) {
      setStatus(`❌ ${err.reason || err.message}`, "error");
    }
  };

  // Transfer
  const transferLand = async (landId, newOwner) => {
    if (!contract) {
      setStatus("Please connect your wallet first.", "error");
      return;
    }
    try {
      setStatus("Sending transfer transaction...", "loading");
      const tx = await contract.transferLand(Number(landId), newOwner);
      await tx.wait();
      setStatus(`✅ Land #${landId} transferred successfully!`, "success");
    } catch (err) {
      setStatus(`❌ ${err.reason || err.message}`, "error");
    }
  };

  // Get Land
  const getLand = async (landId) => {
    if (!contract) return null;
    try {
      const data = await contract.getLand(Number(landId));
      return {
        landId: data.landId.toString(),
        location: data.location,
        area: data.area.toString(),
        owner: data.owner,
        isApproved: data.isApproved,
        ownershipHistory: data.ownershipHistory,
      };
    } catch (err) {
      setStatus(`❌ ${err.reason || err.message}`, "error");
      return null;
    }
  };

  const getAllLandIds = async () => {
    if (!contract) return [];
    const ids = await contract.getAllLandIds();
    return ids.map((id) => id.toString());
  };

  return {
    account,
    isGovernment,
    txStatus,
    clearStatus,
    connectWallet,
    registerLand,
    approveLand,
    transferLand,
    getLand,
    getAllLandIds,
  };
}