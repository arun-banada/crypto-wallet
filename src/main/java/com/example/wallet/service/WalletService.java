package com.example.wallet.service;

import com.example.wallet.model.Transaction;
import com.example.wallet.model.User;
import com.example.wallet.repository.TransactionRepository;
import com.example.wallet.repository.UserRepository;
import com.example.wallet.util.WalletUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class WalletService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Transactional
    public User register(String username, String password) {
        if (userRepository.findByUsername(username).isPresent()) {
            throw new RuntimeException("User already exists");
        }

        String walletAddress = WalletUtil.generateWalletAddress();
        String hashedPassword = passwordEncoder.encode(password);
        User user = new User(username, hashedPassword, walletAddress, 1000.0);
        return userRepository.save(user);
    }

    public User login(String username, String password) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new RuntimeException("Invalid credentials");
        }

        return user;
    }

    @Transactional
    public String send(String from, String to, double amount) {
        if (amount <= 0) {
            throw new RuntimeException("Amount must be greater than zero");
        }

        User sender = userRepository.findByUsername(from)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        User receiver = userRepository.findByUsername(to)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (sender.getBalance() < amount) {
            throw new RuntimeException("Insufficient balance");
        }

        sender.setBalance(sender.getBalance() - amount);
        receiver.setBalance(receiver.getBalance() + amount);

        userRepository.save(sender);
        userRepository.save(receiver);

        Transaction transaction = new Transaction(sender.getUsername(), receiver.getUsername(), amount, LocalDateTime.now());
        transactionRepository.save(transaction);

        return "Transaction successful";
    }

    public List<Transaction> getHistory(String username) {
        userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return transactionRepository.findBySenderOrReceiverOrderByTimestampDesc(username, username);
    }
}
