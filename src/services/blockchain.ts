import { ethers, JsonRpcProvider, Wallet, Contract } from "ethers";

// Configuration
const RPC_URL = process.env.POLYGON_RPC_URL || "https://polygon-rpc.com";
const PRIVATE_KEY = process.env.ADMIN_PRIVATE_KEY;
const IDENTITY_REGISTRY_ADDRESS = process.env.IDENTITY_REGISTRY_ADDRESS || "0x0000000000000000000000000000000000000000";
const PACHA_TOKEN_ADDRESS = process.env.PACHA_TOKEN_ADDRESS || "0x0000000000000000000000000000000000000000";

// Provider and Wallet
const provider = new JsonRpcProvider(RPC_URL);
const wallet = PRIVATE_KEY ? new Wallet(PRIVATE_KEY, provider) : null;

// ABIs (Simplified for ERC-3643)
const IDENTITY_REGISTRY_ABI = [
  "function registerIdentity(address _userAddress, string _uri, uint16 _level) external",
  "function isVerified(address _userAddress) external view returns (bool)"
];

const PACHA_TOKEN_ABI = [
  "function mint(address _to, uint256 _amount) external",
  "function balanceOf(address _account) external view returns (uint256)"
];

/**
 * Registra a un inversor verificado en el Identity Registry de ERC-3643.
 * @param userWalletAddress Dirección de la billetera del inversor.
 */
export async function registerVerifiedInvestor(userWalletAddress: string): Promise<string | null> {
  if (!wallet) {
    console.warn("[BLOCKCHAIN] ADMIN_PRIVATE_KEY no configurada. Saltando registro on-chain.");
    return null;
  }

  try {
    const registryContract = new Contract(IDENTITY_REGISTRY_ADDRESS, IDENTITY_REGISTRY_ABI, wallet);
    
    console.log(`[BLOCKCHAIN] Registrando identidad para: ${userWalletAddress}`);
    
    // Nivel 1: Inversor Acreditado Básico
    const tx = await registryContract.registerIdentity(userWalletAddress, "ipfs://kyc-data", 1);
    const receipt = await tx.wait();
    
    console.log(`[BLOCKCHAIN] Identidad registrada. Hash: ${receipt.hash}`);
    return receipt.hash;
  } catch (error: any) {
    console.error("[BLOCKCHAIN] Error en registerVerifiedInvestor:", error.message);
    return null;
  }
}

/**
 * Emite tokens $PACHA tras una inversión exitosa.
 * @param to Dirección de la billetera del inversor.
 * @param amount Cantidad de tokens a emitir (en unidades enteras).
 */
export async function mintPachaTokens(to: string, amount: number): Promise<string | null> {
  if (!wallet) {
    console.warn("[BLOCKCHAIN] ADMIN_PRIVATE_KEY no configurada. Saltando emisión on-chain.");
    return null;
  }

  try {
    const tokenContract = new Contract(PACHA_TOKEN_ADDRESS, PACHA_TOKEN_ABI, wallet);
    
    // Convertir a wei (asumiendo 18 decimales estándar)
    const amountWei = ethers.parseUnits(amount.toString(), 18);
    
    console.log(`[BLOCKCHAIN] Emitiendo ${amount} $PACHA a: ${to}`);
    
    const tx = await tokenContract.mint(to, amountWei);
    const receipt = await tx.wait();
    
    console.log(`[BLOCKCHAIN] Emisión completada. Hash: ${receipt.hash}`);
    return receipt.hash;
  } catch (error: any) {
    // Capturar errores del Compliance Smart Contract
    if (error.message.includes("Compliance")) {
      console.error("[BLOCKCHAIN] RECHAZO DE CUMPLIMIENTO:", error.message);
    } else {
      console.error("[BLOCKCHAIN] Error en mintPachaTokens:", error.message);
    }
    return null;
  }
}
