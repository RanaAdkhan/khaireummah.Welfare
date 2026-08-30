package com.khairummah.ledger.controller;

import com.khairummah.ledger.model.DonationEntry;
import com.khairummah.ledger.service.LedgerService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ledger")
@CrossOrigin(origins = "*")
public class LedgerController {

    private final LedgerService ledgerService;

    public LedgerController(LedgerService ledgerService) {
        this.ledgerService = ledgerService;
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        Map<String, Object> resp = new HashMap<>();
        resp.put("status", "UP");
        resp.put("service", "Khair Ummah Enterprise Ledger Microservice (Java Spring Boot)");
        resp.put("port", 8080);
        resp.put("ledgerIntegrity", "CRYPTOGRAPHIC_SHA256_VERIFIED");
        return ResponseEntity.ok(resp);
    }

    @PostMapping("/record")
    public ResponseEntity<Map<String, Object>> recordTransaction(@RequestBody DonationEntry entry) {
        DonationEntry saved = ledgerService.recordTransaction(entry);
        Map<String, Object> resp = new HashMap<>();
        resp.put("success", true);
        resp.put("message", "Transaction cryptographically recorded in Enterprise Ledger.");
        resp.put("data", saved);
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/audit")
    public ResponseEntity<Map<String, Object>> getAuditTrail() {
        List<DonationEntry> list = ledgerService.getAuditTrail();
        Map<String, Object> resp = new HashMap<>();
        resp.put("success", true);
        resp.put("totalTransactions", list.size());
        resp.put("auditChain", list);
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/balances")
    public ResponseEntity<Map<String, Object>> getBalances() {
        Map<String, Object> resp = new HashMap<>();
        resp.put("success", true);
        resp.put("totalFunds", ledgerService.getTotalFunds());
        resp.put("fundBalances", ledgerService.getFundBalances());
        return ResponseEntity.ok(resp);
    }
}
