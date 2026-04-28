require("@nomicfoundation/hardhat-toolbox");

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    compilers: [
      {
        version: "0.5.0"
      },
      {
        version: "0.8.0"
      }
    ]
  },
  networks: {
    besuPrivateNetwork:{
      url: "http://63.32.109.84:8545",
      accounts: [
        "0xa1c5044293cea08b4969f5cffeaba2cd2b5a9763a45ebc518d9d628c4e59772f",
        "0x7529479417fb136b733431d47ccd3c7d14ccf45406471eb104296879e6649875",
        "0x512573c1a95ee49a2bc3745a84598a5bc25e5952d10a30c65e3018cb3dc18493",
        "0x26f49fcf53bea0dfa1e0e09e25a06de1a5d7dbf648f6a6ff7c3da6f5f25f29a9",
        "0xb129c445f60a93b4546b08973f11baf85d29ba5b1fc088b17b0bd2c52c27c908",
        "0xb09ca3de4fbd31043b5acdd2d21f645948125d3dde79b9b2bf9efc59fcc8ff88",
        "0xbcd75368541801a62dfc707f9a1af9ec00a7fabb2dbd16cbef2d08ed73452e7a",
        "0xfc991518db97dedcf645e00ad2a66cead0a3febf787037be68fd83330f14a6b7",
        "0x5bc68febb7fe7b975031f0d909e2fb78dfaa2749d868d0a97a31a71ba8cbe321",
        "0xbebb378f0c8dc6bb25990120a3c4e0f99837c4e28322e3a0f2f9820e3300874f",
      ],
    },
    localhost: {
      url: "http://127.0.0.1:8545",
      accounts: [
        "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80", // Example private key for demonstration
      ],
    },
    mainnet: {
      url: "https://mainnet.infura.io/v3/YOUR_INFURA_PROJECT_ID", // Replace with your Infura or Alchemy endpoint
      accounts: [
        // line changed manually
        // "0x4c0883a6910395b27e573c348de11747f3fba24c51d607381672c6bc1d2d55e8", // DO NOT hardcode private keys like this | should use instead accounts: [process.env.PRIVATE_KEY]
      ],
    },
    goerli: {
      url: "https://goerli.infura.io/v3/YOUR_INFURA_PROJECT_ID",
      accounts: [
        "0x4c0883a6910395b27e573c348de11747f3fba24c51d607381672c6bc1d2d55e8", // Same as above, avoid exposing private keys
      ],
    },
    polygon: {
      url: "https://polygon-mainnet.infura.io/v3/YOUR_INFURA_PROJECT_ID",
      accounts: [
        "0x4c0883a6910395b27e573c348de11747f3fba24c51d607381672c6bc1d2d55e8", // Example private key for demonstration
      ],
    },
  },

};
