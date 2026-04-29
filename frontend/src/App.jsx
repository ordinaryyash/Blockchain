// frontend/src/App.jsx
import React, { useState } from "react";
import { useContract } from "./hooks/useContract";
import RegisterForm from "./components/RegisterForm";
import TransferForm from "./components/TransferForm";
import LandViewer from "./components/LandViewer";
import ApproveForm from "./components/ApproveForm";
import StatusBanner from "./components/StatusBanner";
import "./App.css";

export default function App() {
  const {
    account, isGovernment, txStatus, clearStatus,
    connectWallet, registerLand, approveLand, transferLand, getLand, getAllLandIds,
  } = useContract();

  const [activeTab, setActiveTab] = useState("register");

  const tabs = [
    { id: "register", label: "📝 Register",  show: true },
    { id: "transfer", label: "🔁 Transfer",  show: true },
    { id: "view",     label: "🔍 View Land", show: true },
    { id: "approve",  label: "🏛️ Approve",   show: isGovernment },
  ];

  return (
    <div className="app">
      {/* ── Header ─────────────────────────────────────────────── */}
      <header className="header">
        <div className="header-inner">
          <div className="brand">
            <span className="brand-icon">⛓</span>
            <div>
              <h1 className="brand-title">LandChain</h1>
              <p className="brand-sub">Decentralized Land Registry on Ethereum</p>
            </div>
          </div>
          <div className="wallet-section">
            {account ? (
              <div className="wallet-connected">
                <span className="wallet-dot" />
                <span className="wallet-addr">
                  {account.slice(0, 6)}…{account.slice(-4)}
                </span>
                {isGovernment && <span className="gov-badge">🏛️ Authority</span>}
              </div>
            ) : (
              <button className="btn-connect" onClick={connectWallet}>
                Connect MetaMask
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ── Status Banner ───────────────────────────────────────── */}
      {txStatus.msg && (
        <StatusBanner
          message={txStatus.msg}
          type={txStatus.type}
          onClose={clearStatus}
        />
      )}

      {/* ── Tab Navigation ──────────────────────────────────────── */}
      <nav className="tabs">
        {tabs.filter((t) => t.show).map((tab) => (
          <button
            key={tab.id}
            className={`tab-btn ${activeTab === tab.id ? "active" : ""}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {/* ── Main Content ────────────────────────────────────────── */}
      <main className="main">
        {!account && (
          <div className="connect-prompt">
            <div className="connect-prompt-icon">🦊</div>
            <h2>Connect your wallet to get started</h2>
            <p>You need MetaMask to interact with the Land Registry.</p>
            <button className="btn-connect large" onClick={connectWallet}>
              Connect MetaMask
            </button>
          </div>
        )}

        {account && (
          <>
            {activeTab === "register" && (
              <RegisterForm onSubmit={registerLand} />
            )}
            {activeTab === "transfer" && (
              <TransferForm onSubmit={transferLand} />
            )}
            {activeTab === "view" && (
              <LandViewer getLand={getLand} getAllLandIds={getAllLandIds} />
            )}
            {activeTab === "approve" && isGovernment && (
              <ApproveForm onSubmit={approveLand} getAllLandIds={getAllLandIds} getLand={getLand} />
            )}
          </>
        )}
      </main>

      {/* ── Footer ─────────────────────────────────────────────── */}
      <footer className="footer">
        <p>LandChain • Built with Solidity, Hardhat &amp; React • Ethereum Blockchain</p>
      </footer>
    </div>
  );
}
