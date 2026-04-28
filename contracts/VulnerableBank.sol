// SPDX-License-Identifier: MIT
pragma solidity 0.5.0;

contract VulnerableBank {
    // -------------------------
    // Storage
    // -------------------------
    mapping(address => uint256) public customerBalance;

    // Admin & pause
    address public owner;
    address public pendingOwner; // for 2-step ownership transfer
    bool public paused;

    // Basic reentrancy guard for the safe path
    uint256 private _reentrancyLock; // 0 = unlocked, 1 = locked

    // Policy
    uint256 public withdrawalLimit; // optional per-call limit (0 = no limit)
    mapping(address => bool) public blacklisted;

    // Fees (on safeWithdraw only, not on the legacy vulnerable path)
    uint16 public feeBps; // max 10000 = 100%
    address public feeCollector; // where fees go

    // -------------------------
    // Events (easy monitoring hooks)
    // -------------------------
    event Deposit(address indexed user, uint256 amount);
    event WithdrawVulnerable(address indexed user, uint256 amount); // vulnerable path usage
    event WithdrawSafe(
        address indexed user,
        uint256 gross,
        uint256 fee,
        uint256 net
    );

    event Paused(address indexed by);
    event Unpaused(address indexed by);
    event BlacklistUpdated(address indexed user, bool isBlacklisted);
    event WithdrawalLimitChanged(uint256 oldLimit, uint256 newLimit);

    event FeeParamsChanged(
        uint16 oldFeeBps,
        uint16 newFeeBps,
        address oldCollector,
        address newCollector
    );

    event OwnershipTransferRequested(
        address indexed oldOwner,
        address indexed newOwner
    );
    event OwnershipTransferred(
        address indexed oldOwner,
        address indexed newOwner
    );

    event EmergencyWithdraw(address indexed by, uint256 amount);
    event SweepETH(address indexed to, uint256 amount);
    event AdminNote(address indexed by, bytes32 note); // generic "admin did something" breadcrumb

    // -------------------------
    // Modifiers
    // -------------------------
    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    modifier whenNotPaused() {
        require(!paused, "Paused");
        _;
    }

    modifier whenPaused() {
        require(paused, "Not paused");
        _;
    }

    modifier notBlacklisted(address user) {
        require(!blacklisted[user], "Blacklisted");
        _;
    }

    modifier nonReentrant() {
        require(_reentrancyLock == 0, "Reentrancy");
        _reentrancyLock = 1;
        _;
        _reentrancyLock = 0;
    }

    // -------------------------
    // Constructor
    // -------------------------
    constructor() public {
        owner = msg.sender;
        _reentrancyLock = 0;
        // sensible defaults for demo
        feeBps = 0;
        feeCollector = msg.sender;
    }

    // -------------------------
    // User functions
    // -------------------------
    function deposit() public payable whenNotPaused notBlacklisted(msg.sender) {
        require(msg.value > 0, "No value");
        customerBalance[msg.sender] += msg.value;
        emit Deposit(msg.sender, msg.value);
    }

    /**
     * INTENTIONALLY VULNERABLE: mirrors your original (0.5) sample, reentrancy-prone.
     * - No nonReentrant guard
     * - External call before zeroing out (checks-effects-interactions order is wrong)
     * Use this to demo static analysis + runtime alerting whenever this endpoint is touched.
     */

    function withdrawCtmBalance() public whenNotPaused notBlacklisted(msg.sender){
        uint amount = customerBalance[msg.sender];
        require(amount > 0, "No balance to withdraw");
        (bool success, ) = msg.sender.call.value(amount)("");
        require(success, "Transfer failed");
        customerBalance[msg.sender] = 0; // VULNERABILITY: State change after external call
    }

     // -------------------------
    // Admin: pause / policy / fees
    // -------------------------
    function pause() external onlyOwner {
        require(!paused, "Already paused");
        paused = true;
        emit Paused(msg.sender);
    }

    function unpause() external onlyOwner {
        require(paused, "Not paused");
        paused = false;
        emit Unpaused(msg.sender);
    }

    function setBlacklist(address user, bool isBlacklisted) external onlyOwner {
        blacklisted[user] = isBlacklisted;
        emit BlacklistUpdated(user, isBlacklisted);
    }

    function setWithdrawalLimit(uint256 newLimit) external onlyOwner {
        emit WithdrawalLimitChanged(withdrawalLimit, newLimit);
        withdrawalLimit = newLimit; // 0 means "no limit"
    }

    function setFeeBps(uint16 newFeeBps) external onlyOwner {
        require(newFeeBps <= 1000, "Fee too high"); // cap at 10% for demo
        emit FeeParamsChanged(feeBps, newFeeBps, feeCollector, feeCollector);
        feeBps = newFeeBps;
    }

    function setFeeCollector(address newCollector) external onlyOwner {
        require(newCollector != address(0), "Zero collector");
        emit FeeParamsChanged(feeBps, feeBps, feeCollector, newCollector);
        feeCollector = newCollector;
    }

    /**
     * Generic admin-only "sensitive op" you can hook alerts to.
     * E.g., rotating keys in downstream system, toggling a bridge flag, etc.
     */
    function adminSensitiveOperation(bytes32 note) external onlyOwner {
        emit AdminNote(msg.sender, note);
        // no-op for demo
    }

    // -------------------------
    // Admin: 2-step ownership transfer (safer)
    // -------------------------
    function transferOwnership(address newOwner) external onlyOwner {
        require(newOwner != address(0), "Zero newOwner");
        pendingOwner = newOwner;
        emit OwnershipTransferRequested(owner, newOwner);
    }

    function acceptOwnership() external {
        require(msg.sender == pendingOwner, "Not pendingOwner");
        address old = owner;
        owner = pendingOwner;
        pendingOwner = address(0);
        emit OwnershipTransferred(old, owner);
    }

    // -------------------------
    // Admin: emergency & sweeping
    // -------------------------
    /**
     * Emergency withdraw of ETH to owner when paused.
     * For demo: withdraw arbitrary amount (bounded by balance).
     */
    function emergencyWithdraw(uint256 amount) external onlyOwner whenPaused {
        require(amount <= address(this).balance, "Insufficient ETH");
        (bool success, ) = msg.sender.call.value(amount)("");
        require(success, "Emergency transfer failed");
        emit EmergencyWithdraw(msg.sender, amount);
    }

    /**
     * Sweep all ETH to a target (e.g., treasury). Monitor this closely in prod.
     */
    function sweepETH(address payable to) external onlyOwner {
        require(to != address(0), "Zero to");
        uint256 amt = address(this).balance;
        (bool success, ) = to.call.value(amt)("");
        require(success, "Sweep failed");
        emit SweepETH(to, amt);
    }

    // -------------------------
    // View helpers
    // -------------------------
    function getBalance(address user) external view returns (uint256) {
        return customerBalance[user];
    }

    function isPaused() external view returns (bool) {
        return paused;
    }
}
