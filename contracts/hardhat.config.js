require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

const PRIVATE_KEY = process.env.PRIVATE_KEY || "";
const OPBNB_RPC_URL = process.env.OPBNB_RPC_URL || "https://opbnb-testnet-rpc.bnbchain.org";

module.exports = {
  solidity: {
    version: "0.8.24",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200
      }
    }
  },
  networks: {
    hardhat: {},
    opbnbTestnet: {
      url: OPBNB_RPC_URL,
      chainId: 5611,
      accounts: PRIVATE_KEY ? [PRIVATE_KEY.startsWith("0x") ? PRIVATE_KEY : `0x${PRIVATE_KEY}`] : []
    }
  },
  etherscan: {
    apiKey: {
      opbnbTestnet: process.env.OPBNB_EXPLORER_API_KEY || ""
    }
  }
};
