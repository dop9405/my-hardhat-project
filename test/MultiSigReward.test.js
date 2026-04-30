const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MultiSigReward - onlyAllConfirmed", function () {
  let multiSigReward;
  let manager0, manager1, manager2, nonManager;

  beforeEach(async function () {
    [manager0, manager1, manager2, nonManager] = await ethers.getSigners();

    const MultiSigReward = await ethers.getContractFactory("MultiSigReward");
    multiSigReward = await MultiSigReward.deploy([
      manager0.address,
      manager1.address,
      manager2.address,
    ]);
    await multiSigReward.waitForDeployment();
  });

  it("1. manager가 아닌 주소가 confirm() 호출 시 'You are not a manager' 에러 발생", async function () {
    await expect(
      multiSigReward.connect(nonManager).confirm()
    ).to.be.revertedWith("You are not a manager");
  });

  it("2. manager 일부만 confirm한 상태에서 setRewardPerBlock() 호출 시 'Not all confirmed yet' 에러 발생", async function () {
    await multiSigReward.connect(manager0).confirm();
    await multiSigReward.connect(manager1).confirm();

    await expect(
      multiSigReward.connect(manager0).setRewardPerBlock(100)
    ).to.be.revertedWith("Not all confirmed yet");
  });

  it("3. confirm이 하나도 없는 상태에서 setRewardPerBlock() 호출 시 'Not all confirmed yet' 에러 발생", async function () {
    await expect(
      multiSigReward.connect(manager0).setRewardPerBlock(100)
    ).to.be.revertedWith("Not all confirmed yet");
  });

  it("4. 모든 manager가 confirm하면 setRewardPerBlock() 성공 및 rewardPerBlock 업데이트", async function () {
    await multiSigReward.connect(manager0).confirm();
    await multiSigReward.connect(manager1).confirm();
    await multiSigReward.connect(manager2).confirm();

    await multiSigReward.connect(manager0).setRewardPerBlock(500);

    expect(await multiSigReward.rewardPerBlock()).to.equal(500);
  });

  it("5. setRewardPerBlock() 실행 후 confirmCount가 초기화되어 재사용 불가", async function () {
    await multiSigReward.connect(manager0).confirm();
    await multiSigReward.connect(manager1).confirm();
    await multiSigReward.connect(manager2).confirm();
    await multiSigReward.connect(manager0).setRewardPerBlock(500);

    await expect(
      multiSigReward.connect(manager0).setRewardPerBlock(999)
    ).to.be.revertedWith("Not all confirmed yet");
  });
});
