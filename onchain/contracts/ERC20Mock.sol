// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/**
 * @title ERC20Mock
 * @dev Simple ERC20 token used for testing. The constructor mints an initial supply
 *      to a designated address.
 */
contract ERC20Mock is ERC20 {
    constructor(string memory name_, string memory symbol_, address initialOwner, uint256 initialSupply) ERC20(name_, symbol_) {
        _mint(initialOwner, initialSupply);
    }
}
