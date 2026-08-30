package com.khairummah.ledger.service;

import com.khairummah.ledger.model.DonationEntry;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

@Service
public class LedgerService {

    private final List<DonationEntry> auditChain = new CopyOnWriteArrayList<>();
    private final Map<String, Double> fundBalances = new ConcurrentHashMap<>();

    public LedgerService() {
        fundBalances.put("زکوٰۃ", 0.0);
        fundBalances.put("صدقہ", 0.0);
        fundBalances.put("راشن فنڈ", 0.0);
        fundBalances.put("تعلیم فنڈ", 0.0);
        fundBalances.put("ایمبولینس فنڈ", 0.0);
    }

    public synchronized DonationEntry recordTransaction(DonationEntry entry) {
        String prevHash = auditChain.isEmpty() ? "GENESIS_HASH" : auditChain.get(auditChain.size() - 1).getLedgerHash();
        String currentHash = calculateHash(prevHash + entry.getTransactionId() + entry.getAmount() + entry.getFundType());
        entry.setLedgerHash(currentHash);

        auditChain.add(entry);

        fundBalances.merge(entry.getFundType(), entry.getAmount(), Double::sum);

        return entry;
    }

    public List<DonationEntry> getAuditTrail() {
        return Collections.unmodifiableList(auditChain);
    }

    public Map<String, Double> getFundBalances() {
        return Collections.unmodifiableMap(fundBalances);
    }

    public double getTotalFunds() {
        return fundBalances.values().stream().mapToDouble(Double::doubleValue).sum();
    }

    private String calculateHash(String input) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(input.getBytes(StandardCharsets.UTF_8));
            StringBuilder hexString = new StringBuilder();
            for (byte b : hash) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) hexString.append('0');
                hexString.append(hex);
            }
            return hexString.toString();
        } catch (NoSuchAlgorithmException e) {
            return UUID.randomUUID().toString();
        }
    }
}
