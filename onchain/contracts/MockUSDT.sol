// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/**
 * @title MockUSDT
 * @dev Simple ERC20 token used as a mock USDT for testnet escrow.
 *      The constructor mints an initial supply to the deployer (operator).
 */
contract MockUSDT is ERC20 {
    // Override decimals to 6 to mimic USDT
    function decimals() public pure override returns (uint8) {
        return 6;
    }
    constructor(uint256 initialSupply) ERC20("Mock USDT", "USDT") {
        _mint(msg.sender, initialSupply);
    }
}
