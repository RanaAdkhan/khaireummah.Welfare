package com.khairummah.ledger.model;

import java.time.LocalDateTime;

public class DonationEntry {
    private String transactionId;
    private String fundType;
    private String donorName;
    private Double amount;
    private String donorContact;
    private String ledgerHash;
    private LocalDateTime timestamp;

    public DonationEntry() {
        this.timestamp = LocalDateTime.now();
    }

    public DonationEntry(String transactionId, String fundType, String donorName, Double amount, String donorContact, String ledgerHash) {
        this.transactionId = transactionId;
        this.fundType = fundType;
        this.donorName = donorName;
        this.amount = amount;
        this.donorContact = donorContact;
        this.ledgerHash = ledgerHash;
        this.timestamp = LocalDateTime.now();
    }

    public String getTransactionId() { return transactionId; }
    public void setTransactionId(String transactionId) { this.transactionId = transactionId; }

    public String getFundType() { return fundType; }
    public void setFundType(String fundType) { this.fundType = fundType; }

    public String getDonorName() { return donorName; }
    public void setDonorName(String donorName) { this.donorName = donorName; }

    public Double getAmount() { return amount; }
    public void setAmount(Double amount) { this.amount = amount; }

    public String getDonorContact() { return donorContact; }
    public void setDonorContact(String donorContact) { this.donorContact = donorContact; }

    public String getLedgerHash() { return ledgerHash; }
    public void setLedgerHash(String ledgerHash) { this.ledgerHash = ledgerHash; }

    public LocalDateTime getTimestamp() { return timestamp; }
    public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }
}
