const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MT Token - approve & transferFrom", function () {
  let myToken;
  let signer0, signer1;
  const transferAmount = ethers.parseUnits("100", 18);

  beforeEach(async function () {
    [signer0, signer1] = await ethers.getSigners();

    const MyToken = await ethers.getContractFactory("MyToken");
    myToken = await MyToken.deploy();
    await myToken.waitForDeployment();
  });

  it("1. approve: signer0이 signer1에게 토큰 사용 권한 부여", async function () {
    await myToken.connect(signer0).approve(signer1.address, transferAmount);

    const allowance = await myToken.allowance(signer0.address, signer1.address);
    expect(allowance).to.equal(transferAmount);
  });

  it("2. transferFrom: signer1이 signer0의 토큰을 자신에게 전송", async function () {
    await myToken.connect(signer0).approve(signer1.address, transferAmount);

    await myToken
      .connect(signer1)
      .transferFrom(signer0.address, signer1.address, transferAmount);

    const balance = await myToken.balanceOf(signer1.address);
    expect(balance).to.equal(transferAmount);
  });

  it("3. balance 확인: 전송 후 signer0과 signer1의 잔액 검증", async function () {
    const initialBalance = await myToken.balanceOf(signer0.address);

    await myToken.connect(signer0).approve(signer1.address, transferAmount);
    await myToken
      .connect(signer1)
      .transferFrom(signer0.address, signer1.address, transferAmount);

    const signer0Balance = await myToken.balanceOf(signer0.address);
    expect(signer0Balance).to.equal(initialBalance - transferAmount);

    const signer1Balance = await myToken.balanceOf(signer1.address);
    expect(signer1Balance).to.equal(transferAmount);

    console.log("signer0 잔액:", ethers.formatUnits(signer0Balance, 18), "MT");
    console.log("signer1 잔액:", ethers.formatUnits(signer1Balance, 18), "MT");
  });
});