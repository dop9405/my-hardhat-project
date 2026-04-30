// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract MultiSigReward {
    uint256 public rewardPerBlock;

    address[] public managers;
    mapping(address => bool) public isManager;
    mapping(address => bool) public confirmed;
    uint256 public confirmCount;

    constructor(address[] memory _managers) {
        require(_managers.length >= 3, "At least 3 managers required");
        for (uint256 i = 0; i < _managers.length; i++) {
            managers.push(_managers[i]);
            isManager[_managers[i]] = true;
        }
    }

    modifier onlyManager() {
        require(isManager[msg.sender], "You are not a manager");
        _;
    }

    modifier onlyAllConfirmed() {
        require(confirmCount == managers.length, "Not all confirmed yet");
        _;
    }

    function confirm() external onlyManager {
        require(!confirmed[msg.sender], "Already confirmed");
        confirmed[msg.sender] = true;
        confirmCount++;
    }

    function setRewardPerBlock(uint256 _amount) external onlyAllConfirmed {
        rewardPerBlock = _amount;
        _resetConfirmations();
    }

    function _resetConfirmations() internal {
        for (uint256 i = 0; i < managers.length; i++) {
            confirmed[managers[i]] = false;
        }
        confirmCount = 0;
    }
}
