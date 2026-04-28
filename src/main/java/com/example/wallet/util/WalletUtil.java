package com.example.wallet.util;

import java.util.UUID;

public class WalletUtil {
    
    public static String generateWalletAddress() {
        return "WALLET-" + UUID.randomUUID().toString().replace("-", "").toUpperCase().substring(0, 16);
    }
}
