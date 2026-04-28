// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

// ============================================================================
// BlacklistProtection.sol — Genius Act Detector Validation
// ============================================================================
// Detector: blacklist_protection.rs
//
// Detection logic summary:
//   1. Finds state variables with blacklist-related names
//      (blacklist, ban, block, prohibit, restrict, deny, denied, flagged)
//   2. Target functions: mint, burn, transfer, transferFrom (case-insensitive)
//   3. If no blacklist state variable exists → flags all target functions
//   4. If blacklist exists but target function lacks:
//      - A modifier with blacklist-related name, OR
//      - A require/assert call referencing blacklist-related identifiers
//      → flags the unprotected function
// ============================================================================

// ────────────────────────────────────────────────────────────────────────────
// SECTION A — Detector-Triggering Example (Expected FAIL)
// ────────────────────────────────────────────────────────────────────────────
// EXPECTED: Genius Act FAIL
// Reason: Contract has a blacklist mapping but mint/burn/transfer/transferFrom
//         do not reference the blacklist in any modifier or require statement.
//         The detector sees the blacklist state variable, then finds zero
//         blacklist-related protection on each target function.

contract BlacklistUnprotectedToken {
    mapping(address => bool) public blacklisted;
    mapping(address => uint256) public balanceOf;
    uint256 public totalSupply;

    event Transfer(address indexed from, address indexed to, uint256 value);

    function addToBlacklist(address account) external {
        blacklisted[account] = true;
    }

    function removeFromBlacklist(address account) external {
        blacklisted[account] = false;
    }

    function mint(address to, uint256 amount) public {
        totalSupply += amount;
        balanceOf[to] += amount;
    }

    function burn(address from, uint256 amount) public {
        totalSupply -= amount;
        balanceOf[from] -= amount;
    }

    function transfer(address to, uint256 amount) public returns (bool) {
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;
        emit Transfer(msg.sender, to, amount);
        return true;
    }

    function transferFrom(address from, address to, uint256 amount) public returns (bool) {
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        emit Transfer(from, to, amount);
        return true;
    }
}

// ────────────────────────────────────────────────────────────────────────────
// SECTION B — Corrected Version (Expected PASS)
// ────────────────────────────────────────────────────────────────────────────
// EXPECTED: Genius Act PASS
// Reason: Violation resolved via notBlacklisted modifier on all target functions.
//         The detector finds the modifier name contains "blacklist" and considers
//         each function protected.

contract BlacklistProtectedToken {
    mapping(address => bool) public blacklisted;
    mapping(address => uint256) public balanceOf;
    uint256 public totalSupply;

    event Transfer(address indexed from, address indexed to, uint256 value);

    modifier notBlacklisted(address account) {
        require(!blacklisted[account], "Blacklisted");
        _;
    }

    function addToBlacklist(address account) external {
        blacklisted[account] = true;
    }

    function removeFromBlacklist(address account) external {
        blacklisted[account] = false;
    }

    // Corrected: blacklist modifier applied
    function mint(address to, uint256 amount) public notBlacklisted(to) {
        totalSupply += amount;
        balanceOf[to] += amount;
    }

    // Corrected: blacklist modifier applied
    function burn(address from, uint256 amount) public notBlacklisted(from) {
        totalSupply -= amount;
        balanceOf[from] -= amount;
    }

    // Corrected: blacklist modifier applied
    function transfer(address to, uint256 amount) public notBlacklisted(msg.sender) notBlacklisted(to) returns (bool) {
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;
        emit Transfer(msg.sender, to, amount);
        return true;
    }

    // Corrected: blacklist modifier applied
    function transferFrom(address from, address to, uint256 amount) public notBlacklisted(from) notBlacklisted(to) returns (bool) {
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        emit Transfer(from, to, amount);
        return true;
    }
}

// ────────────────────────────────────────────────────────────────────────────
// SECTION C — Undetected Edge Case (Correct PASS)
// ────────────────────────────────────────────────────────────────────────────
// EDGE CASE — Detector does NOT trigger
// EXPECTED: Genius Act PASS
// Explanation: This contract uses a whitelist/allowlist pattern instead of a
//              blacklist. Since no state variable name matches blacklist keywords
//              (blacklist, ban, block, prohibit, restrict, deny, denied, flagged),
//              the detector treats the contract as "no blacklist exists" and flags
//              target functions for lacking a blacklist entirely. However, the
//              whitelist pattern is a STRICTER security model (deny-by-default)
//              making the contract legitimately safe.
//
//              NOTE: The detector WILL flag this because it finds no blacklist
//              variable at all. This is arguably a false positive on whitelisted
//              contracts — see Section E for a different false-positive scenario.
//              Re-classifying: this contract uses `allowList` naming which does
//              NOT match the keyword list, so the detector flags it. But the
//              contract IS safe because allow-listing is stricter than blacklisting.
//              This is documented in Section E instead.
//
//              For a TRUE correct-pass edge case: a contract that inherits a
//              blacklist from a parent contract via C3 linearization, where the
//              detector correctly resolves inherited protection.

contract BlacklistBase {
    mapping(address => bool) public blacklisted;

    modifier notBlacklisted(address account) {
        require(!blacklisted[account], "Blacklisted");
        _;
    }
}

contract InheritedBlacklistToken is BlacklistBase {
    mapping(address => uint256) public balanceOf;
    uint256 public totalSupply;

    event Transfer(address indexed from, address indexed to, uint256 value);

    function mint(address to, uint256 amount) public notBlacklisted(to) {
        totalSupply += amount;
        balanceOf[to] += amount;
    }

    function burn(address from, uint256 amount) public notBlacklisted(from) {
        totalSupply -= amount;
        balanceOf[from] -= amount;
    }

    function transfer(address to, uint256 amount) public notBlacklisted(msg.sender) notBlacklisted(to) returns (bool) {
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;
        emit Transfer(msg.sender, to, amount);
        return true;
    }

    function transferFrom(address from, address to, uint256 amount) public notBlacklisted(from) notBlacklisted(to) returns (bool) {
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        emit Transfer(from, to, amount);
        return true;
    }
}

// ────────────────────────────────────────────────────────────────────────────
// SECTION D — Undetected Edge Case (Incorrect FAIL)
// ────────────────────────────────────────────────────────────────────────────
// EDGE CASE — Detector blind spot
// EXPECTED: Genius Act FAIL (but detector will PASS)
// Explanation: This contract delegates blacklist checks to an external oracle
//              contract. The detector cannot follow cross-contract calls, so it
//              sees no blacklist state variable in this contract and no blacklist
//              keywords in modifiers or requires. The detector flags for "missing
//              blacklist" but the REAL blind spot is: the oracle itself could be
//              compromised, returning false for all addresses, effectively
//              disabling the blacklist. The detector cannot reason about external
//              contract trust boundaries.

interface IBlacklistOracle {
    function isBlacklisted(address account) external view returns (bool);
}

contract OracleBlacklistedToken {
    IBlacklistOracle public oracle;
    mapping(address => uint256) public balanceOf;
    uint256 public totalSupply;

    event Transfer(address indexed from, address indexed to, uint256 value);

    constructor(IBlacklistOracle _oracle) {
        oracle = _oracle;
    }

    modifier checkOracle(address account) {
        require(!oracle.isBlacklisted(account), "Blacklisted by oracle");
        _;
    }

    function mint(address to, uint256 amount) public checkOracle(to) {
        totalSupply += amount;
        balanceOf[to] += amount;
    }

    function burn(address from, uint256 amount) public checkOracle(from) {
        totalSupply -= amount;
        balanceOf[from] -= amount;
    }

    function transfer(address to, uint256 amount) public checkOracle(msg.sender) checkOracle(to) returns (bool) {
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;
        emit Transfer(msg.sender, to, amount);
        return true;
    }

    function transferFrom(address from, address to, uint256 amount) public checkOracle(from) checkOracle(to) returns (bool) {
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        emit Transfer(from, to, amount);
        return true;
    }
}

// ────────────────────────────────────────────────────────────────────────────
// SECTION E — False Positive Scenario
// ────────────────────────────────────────────────────────────────────────────
// FALSE POSITIVE
// Detector flags this, but Genius Act SHOULD PASS
// Explanation: This contract uses a "blocked" state variable for rate-limiting
//              (cooldown mechanism), not for address blacklisting. The detector's
//              keyword list includes "block" as a blacklist-related term, so it
//              considers this a blacklist variable. It then checks whether target
//              functions reference "blocked" in their modifiers/requires. The
//              cooldown check uses the same variable name, so some functions pass
//              while others are flagged. The intent is rate-limiting, not
//              address-based sanctions compliance.

contract RateLimitedToken {
    mapping(address => uint256) public blocked;
    mapping(address => uint256) public balanceOf;
    uint256 public totalSupply;

    event Transfer(address indexed from, address indexed to, uint256 value);

    modifier cooldownCheck(address account) {
        require(blocked[account] < block.timestamp, "Cooldown active");
        _;
    }

    function mint(address to, uint256 amount) public {
        totalSupply += amount;
        balanceOf[to] += amount;
    }

    function burn(address from, uint256 amount) public {
        totalSupply -= amount;
        balanceOf[from] -= amount;
    }

    function transfer(address to, uint256 amount) public returns (bool) {
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;
        emit Transfer(msg.sender, to, amount);
        return true;
    }

    function transferFrom(address from, address to, uint256 amount) public returns (bool) {
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        emit Transfer(from, to, amount);
        return true;
    }
}