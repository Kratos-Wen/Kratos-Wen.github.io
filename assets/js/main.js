const year = document.querySelector("#year");
if (year) {
  year.textContent = new Date().getFullYear();
}

const navMenu = document.querySelector(".nav-menu");
const navLinks = document.querySelector("#nav-links");

if (navMenu && navLinks) {
  const toggle = navMenu.querySelector("summary");
  navMenu.addEventListener("toggle", () => {
    if (navMenu.open) navLinks.scrollTop = 0;
  });
  navLinks.addEventListener("click", (event) => {
    if (event.target.closest("a")) navMenu.open = false;
  });

  function dismissOutside(event) {
    if (navMenu.open && !navMenu.contains(event.target) && !navLinks.contains(event.target)) {
      navMenu.open = false;
    }
  }
  document.addEventListener("click", dismissOutside);
  document.addEventListener("focusin", dismissOutside);
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !navMenu.open) return;
    navMenu.open = false;
    toggle.focus({preventScroll: true});
  });

  // Let CSS decide when navigation is inline, including at larger text sizes.
  function resetInlineMenu() {
    if (navMenu.open && !toggle.getClientRects().length) navMenu.open = false;
  }
  if ("ResizeObserver" in window) new ResizeObserver(resetInlineMenu).observe(toggle);
  else window.addEventListener("resize", resetInlineMenu);
  // A visitor may have followed an anchor before this script loaded.
  if (navMenu.open && navMenu.getBoundingClientRect().bottom <= 0) navMenu.open = false;
  navMenu.dataset.ready = "";
}

const citations = {
  livecpr2026: {
    citation: "D. Wen, J. Fu, S. Xiang, W. Guo, J. Zheng, Y. Chen, R. Liu, et al. LiveCPR: A Benchmark and a Runtime Verifier for Time-Critical Proactive Mistake Correction. arXiv preprint arXiv:2612.10144, 2026.",
    bibtex: `@misc{livecpr2026,
  title={{LiveCPR: A Benchmark and a Runtime Verifier for Time-Critical Proactive Mistake Correction}},
  author={Wen, Di and Fu, Jia and Xiang, Sike and Guo, Wenhao and Zheng, Junwei and Chen, Yufan and Liu, Ruiping and Wu, Chengzhi and Teng, Fei and Qu, Ziwen and Liao, Rijun and Atapour-Abarghouei, Amir and Paudel, Danda Pani and Yang, Kailun and Peng, Kunyu},
  year={2026},
  eprint={2612.10144},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2612.10144}
}`,
  },
  ocwm2026: {
    citation: "D. Wen, W. Guo, K. Yang, Y. Chen, J. Zheng, R. Liu, R. Stiefelhagen, K. Peng. The Object Is the State: A Configuration World Model for Procedural Video Understanding. arXiv preprint arXiv:2612.10137, 2026.",
    bibtex: `@misc{ocwm2026,
  title={{The Object Is the State: A Configuration World Model for Procedural Video Understanding}},
  author={Wen, Di and Guo, Wenhao and Yang, Kailun and Chen, Yufan and Zheng, Junwei and Liu, Ruiping and Stiefelhagen, Rainer and Peng, Kunyu},
  year={2026},
  eprint={2612.10137},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2612.10137}
}`,
  },
  egoproof2026: {
    citation: "Z. Chen, D. Wen, W. Guo, H. Sun, F. Teng, C. Wu, Y. Chen, et al. Did It Actually Happen? Benchmarking Hallucinations in Instruction-Guided Procedural Video Understanding. arXiv preprint arXiv:2612.04816, 2026.",
    bibtex: `@misc{egoproof2026,
  title={{Did It Actually Happen? Benchmarking Hallucinations in Instruction-Guided Procedural Video Understanding}},
  author={Chen, Zhihang and Wen, Di and Guo, Wenhao and Sun, Haiwen and Teng, Fei and Wu, Chengzhi and Chen, Yufan and Liu, Ruiping and Zheng, Junwei and Venturoli, Lorenzo and Paudel, Pramish and Sarfraz, M. Saquib and Yang, Kailun and Van Gool, Luc and Paudel, Danda Pani and Peng, Kunyu},
  year={2026},
  eprint={2612.04816},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2612.04816}
}`,
  },
  rolo2026: {
    citation: "Y. Yang, K. Luo, H. Lin, D. Wen, R. Liu, K. Peng, K. Yang. Robot Only Looks Once: Advancing ERP-Native Open-Vocabulary Panoramic Referring Segmentation for Embodied Target Acquisition and Inspection. arXiv preprint arXiv:2612.04024, 2026.",
    bibtex: `@misc{rolo2026,
  title={{Robot Only Looks Once: Advancing ERP-Native Open-Vocabulary Panoramic Referring Segmentation for Embodied Target Acquisition and Inspection}},
  author={Yang, Yunxiao and Luo, Kai and Lin, Haoran and Wen, Di and Liu, Ruiping and Peng, Kunyu and Yang, Kailun},
  year={2026},
  eprint={2612.04024},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2612.04024}
}`,
  },
  agentEfficiency2026: {
    citation: "Y. Liu, Y. Tan, Z. Liu, Z. Yang, Z. Deng, H. Feng, W. Zhang, K. Peng, R. Timofte, Y. LI, Z. Peng, D. Wen, et al. Beyond Task Success: A Tool-Use Agent Efficiency Benchmark. arXiv preprint arXiv:2611.38972, 2026.",
    bibtex: `@misc{agentEfficiency2026,
  title={{Beyond Task Success: A Tool-Use Agent Efficiency Benchmark}},
  author={Liu, Yu and Tan, Yuedong and Liu, Zhilin and Yang, Zhiwei and Deng, Zheyuan and Feng, Hanqi and Zhang, Wenxiao and Peng, Kunyu and Timofte, Radu and LI, Youxing and Peng, Zixiang and Wen, Di and Zheng, Junwei and Liu, Ruiping and Chen, Yufan and Zhao, Guobin and Wu, Minheng and Guo, Wenhao and Ma, Zhiyuan and Kong, Weitong and Zhang, Ruodi and Sun, Haiwen and Meng, Jiazhen and Lyu, Qingshuo and Li, Yanjing and Qian, Tingli and Qi, Xuan and Zhang, Chenhao and Xi, Xiuwen and Zhang, Shaojie and Fu, Pei and Hong, Jin B. and Liu, Yanbing and Luan, Jian and Poczos, Barnabas and Li, Li Erran},
  year={2026},
  eprint={2611.38972},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2611.38972}
}`,
  },
  scribbleRobustness2026: {
    citation: "M. Wu, D. Wen, R. Liu, J. Zheng, Y. Chen, K. Yang, K. Peng. What Breaks Scribble-Supervised Segmentation? An Audit-Informed Benchmark for Scribble Annotation Robustness. arXiv preprint arXiv:2611.12674, 2026.",
    bibtex: `@misc{scribbleRobustness2026,
  title={{What Breaks Scribble-Supervised Segmentation? An Audit-Informed Benchmark for Scribble Annotation Robustness}},
  author={Wu, Minheng and Wen, Di and Liu, Ruiping and Zheng, Junwei and Chen, Yufan and Yang, Kailun and Peng, Kunyu},
  year={2026},
  eprint={2611.12674},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2611.12674}
}`,
  },
  readParseDescribe2026: {
    citation: "Y. Chen, Y. Chen, Z. Cai, R. Liu, J. Zheng, J. Wei, D. Wen, et al. Read, Parse, Describe: Unified Document Parsing with Visual Element Description Generation. Advances in Neural Information Processing Systems (NeurIPS), 2026.",
    bibtex: `@inproceedings{readParseDescribe2026,
  title={{Read, Parse, Describe: Unified Document Parsing with Visual Element Description Generation}},
  author={Chen, Yuheng and Chen, Yufan and Cai, Zhuojun and Liu, Ruiping and Zheng, Junwei and Wei, Jiale and Wen, Di and Fan, Weijia and Peng, Kunyu and Zhang, Jiaming and Stiefelhagen, Rainer},
  year={2026},
  booktitle={Advances in Neural Information Processing Systems (NeurIPS)},
  eprint={2610.20335},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2610.20335}
}`,
  },
  insight2026: {
    citation: "J. Zheng, J. Wei, D. Wen, Y. Chen, R. Liu, C. Wu, K. Peng, K. Yang, J. Zhang. InSight: A Mobile Assistant Helping Visually Impaired People Navigate Unfamiliar Environment. arXiv preprint arXiv:2610.17660, 2026.",
    bibtex: `@misc{insight2026,
  title={{InSight: A Mobile Assistant Helping Visually Impaired People Navigate Unfamiliar Environment}},
  author={Zheng, Junwei and Wei, Jiale and Wen, Di and Chen, Yufan and Liu, Ruiping and Wu, Chengzhi and Peng, Kunyu and Yang, Kailun and Zhang, Jiaming},
  year={2026},
  eprint={2610.17660},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2610.17660}
}`,
  },
  vldocir2026: {
    citation: "S. Ott, Y. Chen, R. Liu, J. Zheng, J. Wei, D. Wen, K. Peng, J. Zhang, R. Stiefelhagen. VL-DocIR: A Benchmark for Vision-Based Long Document Information Retrieval. Advances in Neural Information Processing Systems (NeurIPS), 2026.",
    bibtex: `@inproceedings{vldocir2026,
  title={{VL-DocIR: A Benchmark for Vision-Based Long Document Information Retrieval}},
  author={Ott, Simon and Chen, Yufan and Liu, Ruiping and Zheng, Junwei and Wei, Jiale and Wen, Di and Peng, Kunyu and Zhang, Jiaming and Stiefelhagen, Rainer},
  year={2026},
  booktitle={Advances in Neural Information Processing Systems (NeurIPS)},
  eprint={2610.17057},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2610.17057}
}`,
  },
  omniact2026: {
    citation: "R. Wu, F. Teng, D. Wen, G. Zhao, K. Peng, K. Yang. OmniAct3D: Leveraging Foundation Geometry and Evidence-Grounded Reasoning for Panoramic 3D Detection. arXiv preprint arXiv:2610.03015, 2026.",
    bibtex: `@misc{omniact2026,
  title={{OmniAct3D: Leveraging Foundation Geometry and Evidence-Grounded Reasoning for Panoramic 3D Detection}},
  author={Wu, Runtong and Teng, Fei and Wen, Di and Zhao, Guoqiang and Peng, Kunyu and Yang, Kailun},
  year={2026},
  eprint={2610.03015},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2610.03015}
}`,
  },
  fuseye2026: {
    citation: "W. Su, K. Luo, D. Wen, R. Liu, Y. Chen, J. Zheng, K. Peng, K. Yang. FUSEye: Training-Light Fisheye Detection with Overlapping Views and Zero-Initialized Adapters. arXiv preprint arXiv:2610.02799, 2026.",
    bibtex: `@misc{fuseye2026,
  title={{FUSEye: Training-Light Fisheye Detection with Overlapping Views and Zero-Initialized Adapters}},
  author={Su, Wenya and Luo, Kai and Wen, Di and Liu, Ruiping and Chen, Yufan and Zheng, Junwei and Peng, Kunyu and Yang, Kailun},
  year={2026},
  eprint={2610.02799},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2610.02799}
}`,
  },
  egogears2026: {
    citation: "Y. Tan, L. Qi, Y. Liu, D. Wen, R. Liu, X. Wang, Y. Chen, et al. Does Local Video Understanding Transfer Across Encounters? The EgoGears Benchmark. arXiv preprint arXiv:2609.37938, 2026.",
    bibtex: `@misc{egogears2026,
  title={{Does Local Video Understanding Transfer Across Encounters? The EgoGears Benchmark}},
  author={Tan, Yuedong and Qi, Lei and Liu, Yu and Wen, Di and Liu, Ruiping and Wang, Xiaoye and Chen, Yufan and Zheng, Junwei and Wu, Chengzhi and Zhang, Chen and Chen, Zhihang and Sun, Haiwen and Wu, Zongwei and Timofte, Radu and Paudel, Danda Pani and Peng, Kunyu},
  year={2026},
  eprint={2609.37938},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2609.37938}
}`,
  },
  heir2026: {
    citation: "D. Wen, W. Guo, Y. Tan, Y. Huang, M. Wu, Z. Chen, H. Sun, et al. HEIR: Learning Human-Entity Interactions with Functional Roles. arXiv preprint arXiv:2609.35955, 2026.",
    bibtex: `@misc{heir2026,
  title={{HEIR: Learning Human-Entity Interactions with Functional Roles}},
  author={Wen, Di and Guo, Wenhao and Tan, Yuedong and Huang, Yun and Wu, Minheng and Chen, Zhihang and Sun, Haiwen and Teng, Fei and Gao, Zhiyuan and Zhang, Yufeng and Luo, Yuanhao and Zhang, Jingqi and Chen, Yufan and Zheng, Junwei and Liu, Ruiping and Wei, Jiale and Yang, Kailun and Peng, Kunyu},
  year={2026},
  eprint={2609.35955},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2609.35955}
}`,
  },
  lidarHallu2026: {
    citation: "R. Yang, M. Akkoyun, D. Wen, R. Liu, Y. Chen, J. Zheng, X. Wang, et al. Do LiDAR Language Models Really Understand Spatio-temporal Relationships? arXiv preprint arXiv:2609.24452, 2026.",
    bibtex: `@misc{lidarHallu2026,
  title={{Do LiDAR Language Models Really Understand Spatio-temporal Relationships?}},
  author={Yang, Runyi and Akkoyun, Murat and Wen, Di and Liu, Ruiping and Chen, Yufan and Zheng, Junwei and Wang, Xiaoye and Yang, Kailun and Paudel, Danda Pani and Van Gool, Luc and Peng, Kunyu},
  year={2026},
  eprint={2609.24452},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2609.24452}
}`,
  },
  latentActions2026: {
    citation: "D. Wen, R. Zhang, K. Yang, K. Peng. Algebraic Consistency Alone Does Not Certify Temporal Structure in Latent Action Models. arXiv preprint arXiv:2609.23478, 2026.",
    bibtex: `@misc{latentActions2026,
  title={{Algebraic Consistency Alone Does Not Certify Temporal Structure in Latent Action Models}},
  author={Wen, Di and Zhang, Ruodi and Yang, Kailun and Peng, Kunyu},
  year={2026},
  eprint={2609.23478},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2609.23478}
}`,
  },
  focalvla2026: {
    citation: "Z. Gao, D. Wen, Y. Zhan, M. Khoshnazar, J. Sch\u00e4fer, K. Peng, M. Beetz. FOCAL-VLA: Subtask-Guided Geometry Distillation and Implicit World Modeling for Vision-Language-Action Models. arXiv preprint arXiv:2609.21228, 2026.",
    bibtex: `@misc{focalvla2026,
  title={{FOCAL-VLA: Subtask-Guided Geometry Distillation and Implicit World Modeling for Vision-Language-Action Models}},
  author={Gao, Zhiyuan and Wen, Di and Zhan, Yanxiang and Khoshnazar, Mohammad and Sch{\\"a}fer, Jeroen and Peng, Kunyu and Beetz, Michael},
  year={2026},
  eprint={2609.21228},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2609.21228}
}`,
  },
  hact2026: {
    citation: "D. Wen, J. Weissert, L. M. Scherrer, C. Z\u00f6llner, K. Yang, R. Liu, Y. Chen, J. Wei, J. Zheng, K. Peng. Hand-Aware Transition Modeling for Bimanual Procedural Anomaly Detection. arXiv preprint arXiv:2609.21207, 2026.",
    bibtex: `@misc{hact2026,
  title={{Hand-Aware Transition Modeling for Bimanual Procedural Anomaly Detection}},
  author={Wen, Di and Weissert, Jimmy and Scherrer, Luc Maria and Z{\\"o}llner, Cedric and Yang, Kailun and Liu, Ruiping and Chen, Yufan and Wei, Jiale and Zheng, Junwei and Peng, Kunyu},
  year={2026},
  eprint={2609.21207},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2609.21207}
}`,
  },
  provia2026: {
    citation: "D. Wen, K. Yang, J. Weissert, L. M. Scherrer, C. Z\u00f6llner, R. Liu, Y. Chen, J. Wei, J. Zheng, K. Peng. PROVIA: Procedure State Tracking for Online Mistake Detection in Egocentric Videos. arXiv preprint arXiv:2609.20638, 2026.",
    bibtex: `@misc{provia2026,
  title={{PROVIA: Procedure State Tracking for Online Mistake Detection in Egocentric Videos}},
  author={Wen, Di and Yang, Kailun and Weissert, Jimmy and Scherrer, Luc Maria and Z{\\"o}llner, Cedric and Liu, Ruiping and Chen, Yufan and Wei, Jiale and Zheng, Junwei and Peng, Kunyu},
  year={2026},
  eprint={2609.20638},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2609.20638}
}`,
  },
  inspect2026: {
    citation: "D. Wen, K. Yang, W. Guo, Y. Shi, J. Zheng, Y. Chen, R. Liu, J. Wei, R. Rayyes, K. Peng. INSPECT: Learning Robot View Selection from Assistant Use. arXiv preprint arXiv:2609.20615, 2026.",
    bibtex: `@misc{inspect2026,
  title={{INSPECT: Learning Robot View Selection from Assistant Use}},
  author={Wen, Di and Yang, Kailun and Guo, Wenhao and Shi, Yitian and Zheng, Junwei and Chen, Yufan and Liu, Ruiping and Wei, Jiale and Rayyes, Rania and Peng, Kunyu},
  year={2026},
  eprint={2609.20615},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2609.20615}
}`,
  },
  corefgs2026: {
    citation: "Z. Zhou, K. Peng, R. Yang, J. Cai, D. Wen, R. Liu, D. P. Paudel, Y. Zhou, L. Van Gool, K. Yang. CoRef-GS: Cooperative Referring Gaussian Splatting for Multi-Agent Scene Understanding. arXiv preprint arXiv:2609.20586, 2026.",
    bibtex: `@misc{corefgs2026,
  title={{CoRef-GS: Cooperative Referring Gaussian Splatting for Multi-Agent Scene Understanding}},
  author={Zhou, Zhikun and Peng, Kunyu and Yang, Runyi and Cai, Junhao and Wen, Di and Liu, Ruiping and Paudel, Danda Pani and Zhou, Yi and Van Gool, Luc and Yang, Kailun},
  year={2026},
  eprint={2609.20586},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2609.20586}
}`,
  },
  robofind2026: {
    citation: "R. Liu, S. Quan, Q. Yin, J. Zhang, J. Zheng, Y. Chen, D. Wen, et al. RoboFind: Multi-Agent Personalized Object Search for People Who Are Blind or Have Low Vision. arXiv preprint arXiv:2609.20330, 2026.",
    bibtex: `@misc{robofind2026,
  title={{RoboFind: Multi-Agent Personalized Object Search for People Who Are Blind or Have Low Vision}},
  author={Liu, Ruiping and Quan, Shaofang and Yin, Qian and Zhang, Jingqi and Zheng, Junwei and Chen, Yufan and Wen, Di and Fan, Weijia and Yang, Kailun and Sarfraz, M. Saquib and Asfour, Tamim and Peng, Kunyu and Stiefelhagen, Rainer},
  year={2026},
  eprint={2609.20330},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2609.20330}
}`,
  },
  guidefetch2026: {
    citation: "Q. Yin, R. Liu, K. Peng, J. Man, I. B. Sandan, J. Zheng, Y. Chen, D. Wen, K. Yang, R. Stiefelhagen. GuideFetch: A Task Coordination Framework for Concurrent Navigation and Object Retrieval in Assistive Robot Dogs. Multimodal Digital Agents Workshop at ECCV, 2026.",
    bibtex: `@inproceedings{guidefetch2026,
  title={{GuideFetch: A Task Coordination Framework for Concurrent Navigation and Object Retrieval in Assistive Robot Dogs}},
  author={Yin, Qian and Liu, Ruiping and Peng, Kunyu and Man, Jianxiang and Sandan, Isik Baran and Zheng, Junwei and Chen, Yufan and Wen, Di and Yang, Kailun and Stiefelhagen, Rainer},
  year={2026},
  booktitle={Multimodal Digital Agents Workshop at ECCV},
  eprint={2608.18292},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2608.18292}
}`,
  },
  hgeotopomap2026: {
    citation: "S. Li, K. Peng, D. Wen, B. Hou, Z. Li, K. Yang. HGeo-TopoMap: Boosting Topological Mapping with Hierarchical Geometric Priors. arXiv preprint arXiv:2607.21281, 2026.",
    bibtex: `@misc{hgeotopomap2026,
  title={{HGeo-TopoMap: Boosting Topological Mapping with Hierarchical Geometric Priors}},
  author={Li, Siyu and Peng, Kunyu and Wen, Di and Hou, Beiping and Li, Zhiyong and Yang, Kailun},
  year={2026},
  eprint={2607.21281},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2607.21281}
}`,
  },
  trajectoryTransfer2026: {
    citation: "Y. Shi, D. Wen, Z. Han, Z. Guo, Y. Hu, E. Welte, K. Peng, R. Stiefelhagen, R. Rayyes. Hand-centric Human-to-Robot Trajectory Transfer from Video Demonstrations via Object Category-agnostic Temporal Localization. arXiv preprint arXiv:2606.10743, 2026.",
    bibtex: `@misc{trajectoryTransfer2026,
  title={{Hand-centric Human-to-Robot Trajectory Transfer from Video Demonstrations via Object Category-agnostic Temporal Localization}},
  author={Shi, Yitian and Wen, Di and Han, Zhengqi and Guo, Zicheng and Hu, Yu and Welte, Edgar and Peng, Kunyu and Stiefelhagen, Rainer and Rayyes, Rania},
  year={2026},
  eprint={2606.10743},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2606.10743}
}`,
  },
  egoexomem2026: {
    citation: "R. Liu, J. Zheng, Y. Chen, D. Wen, S. Quan, C. Wu, J. Zhang, K. Yang, K. Peng, R. Stiefelhagen. EgoExoMem: Cross-View Memory Reasoning over Synchronized Egocentric and Exocentric Videos. arXiv preprint arXiv:2605.18734, 2026.",
    bibtex: `@misc{egoexomem2026,
  title={{EgoExoMem: Cross-View Memory Reasoning over Synchronized Egocentric and Exocentric Videos}},
  author={Liu, Ruiping and Zheng, Junwei and Chen, Yufan and Wen, Di and Quan, Shaofang and Wu, Chengzhi and Zhang, Jiaming and Yang, Kailun and Peng, Kunyu and Stiefelhagen, Rainer},
  year={2026},
  eprint={2605.18734},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2605.18734}
}`,
  },
  seeingTogether2026: {
    citation: "K. Peng, Z. Zhou, K. Yang, D. Wen, R. Liu, Y. Chen, J. Zheng, et al. Seeing Together: Multi-Robot Cooperative Egocentric Spatial Reasoning with Multimodal Large Language Models. Advances in Neural Information Processing Systems (NeurIPS), 2026.",
    bibtex: `@inproceedings{seeingTogether2026,
  title={{Seeing Together: Multi-Robot Cooperative Egocentric Spatial Reasoning with Multimodal Large Language Models}},
  author={Peng, Kunyu and Zhou, Zhikun and Yang, Kailun and Wen, Di and Liu, Ruiping and Chen, Yufan and Zheng, Junwei and Shi, Hao and Zhou, Yi and Sarfraz, M. Saquib and Paudel, Danda Pani and Van Gool, Luc},
  year={2026},
  booktitle={Advances in Neural Information Processing Systems (NeurIPS)},
  eprint={2605.18431},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2605.18431}
}`,
  },
  impactScribe2026: {
    citation: "Q. Yin, D. Wen, K. Peng, D. Schneider, Z. Zhong, A. Jaus, Z. Marinov, et al. IMPACT-Scribe: Interactive Temporal Action Segmentation with Boundary Scribbles and Query Planning. arXiv preprint arXiv:2605.01668, 2026.",
    bibtex: `@misc{impactScribe2026,
  title={{IMPACT-Scribe: Interactive Temporal Action Segmentation with Boundary Scribbles and Query Planning}},
  author={Yin, Qian and Wen, Di and Peng, Kunyu and Schneider, David and Zhong, Zeyun and Jaus, Alexander and Marinov, Zdravko and Wei, Jiale and Liu, Ruiping and Zheng, Junwei and Chen, Yufan and Zhang, Chen and Qi, Lei and Stiefelhagen, Rainer},
  year={2026},
  eprint={2605.01668},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2605.01668}
}`,
  },
  impactHoi2026: {
    citation: "H. Zhang, D. Wen, K. Peng, D. Schneider, Z. Zhong, A. Jaus, Z. Marinov, et al. IMPACT-HOI: Supervisory Control for Onset-Anchored Partial HOI Event Construction. arXiv preprint arXiv:2605.01666, 2026.",
    bibtex: `@misc{impactHoi2026,
  title={{IMPACT-HOI: Supervisory Control for Onset-Anchored Partial HOI Event Construction}},
  author={Zhang, Haoshen and Wen, Di and Peng, Kunyu and Schneider, David and Zhong, Zeyun and Jaus, Alexander and Marinov, Zdravko and Wei, Jiale and Liu, Ruiping and Zheng, Junwei and Chen, Yufan and Zhang, Yufeng and Luo, Yuanhao and Qi, Lei and Stiefelhagen, Rainer},
  year={2026},
  eprint={2605.01666},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2605.01666}
}`,
  },
  impactCycle2026: {
    citation: "W. Kong, D. Wen, K. Peng, D. Schneider, Z. Zhong, A. Jaus, Z. Marinov, et al. IMPACT-CYCLE: A Contract-Based Multi-Agent System for Claim-Level Supervisory Correction of Long-Video Semantic Memory. arXiv preprint arXiv:2604.20136, 2026.",
    bibtex: `@misc{impactCycle2026,
  title={{IMPACT-CYCLE: A Contract-Based Multi-Agent System for Claim-Level Supervisory Correction of Long-Video Semantic Memory}},
  author={Kong, Weitong and Wen, Di and Peng, Kunyu and Schneider, David and Zhong, Zeyun and Jaus, Alexander and Marinov, Zdravko and Wei, Jiale and Liu, Ruiping and Zheng, Junwei and Chen, Yufan and Qi, Lei and Stiefelhagen, Rainer},
  year={2026},
  eprint={2604.20136},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2604.20136}
}`,
  },
  workload2027: {
    citation: "R. Wolf, C. Dreher, M. Zaremski, L. Kunzmann, D. Wen, Y. Shi, A. Taranovic, et al. Cognitive workload-guided learning of manipulation behaviors from human demonstrations in industrial settings. Journal of Manufacturing Systems 90, 41-54, 2027. Available online November 2026.",
    bibtex: `@article{workload2027,
  title={{Cognitive workload-guided learning of manipulation behaviors from human demonstrations in industrial settings}},
  author={Wolf, Rosa and Dreher, Christian and Zaremski, Manuel and Kunzmann, Linus and Wen, Di and Shi, Yitian and Taranovic, Aleksandar and Baumg{\\"a}rtner, Jan and Neumann, Gerhard and Stiefelhagen, Rainer and Peng, Kunyu and Deml, Barbara and Asfour, Tamim and Rayyes, Rania},
  year={2027},
  journal={Journal of Manufacturing Systems},
  volume={90},
  pages={41--54},
  doi={10.1016/j.jmsy.2026.11.002},
  note={Available online November 2026},
  url={https://doi.org/10.1016/j.jmsy.2026.11.002}
}`,
  },
  omnimedseg2026: {
    citation: "Z. Marinov, A. Jaus, S. Rei\u00df, T. Schlumberger, J. Wei, D. Wen, J. Zheng, J. Kleesiek, R. Stiefelhagen. OmniMedSeg: A Large-Scale Standardized Benchmark for Interactive Medical Image Segmentation. Preprint, KITopen, 2026.",
    bibtex: `@misc{omnimedseg2026,
  title={{OmniMedSeg: A Large-Scale Standardized Benchmark for Interactive Medical Image Segmentation}},
  author={Marinov, Zdravko and Jaus, Alexander and Rei{\\ss}, Simon and Schlumberger, Tobias and Wei, Jiale and Wen, Di and Zheng, Junwei and Kleesiek, Jens and Stiefelhagen, Rainer},
  year={2026},
  doi={10.5445/IR/1000194202},
  note={Preprint, KITopen},
  url={https://publikationen.bibliothek.kit.edu/1000194202}
}`,
  },
  defectDetection2026: {
    citation: "D. Koch, M. Ohland, D. Wen, K. Peng, M. Benfer, R. Stiefelhagen, G. Lanza. Autonomously Detecting Defects in Circular Production Using Multimodal Large Language Models and Retrieval Augmentation. Preprint, KITopen; presented at CCPT 2026.",
    bibtex: `@misc{defectDetection2026,
  title={{Autonomously Detecting Defects in Circular Production Using Multimodal Large Language Models and Retrieval Augmentation}},
  author={Koch, Dominik and Ohland, Marvin and Wen, Di and Peng, Kunyu and Benfer, Martin and Stiefelhagen, Rainer and Lanza, Gisela},
  year={2026},
  doi={10.5445/IR/1000193853},
  note={Preprint, KITopen; presented at CCPT 2026},
  url={https://publikationen.bibliothek.kit.edu/1000193853}
}`,
  },
  homimic2026: {
    citation: "Z. Guo, Y. Shi, Y. Hu, Z. Han, D. Wen, R. Rayyes. HOMimic: Distilling Manipulation Trajectories from Human Videos via Multi-Stage Interaction Reasoning and Taxonomy-Aware Retargeting. Beyond Teleoperation Workshop at ICRA, 2026.",
    bibtex: `@inproceedings{homimic2026,
  title={{HOMimic: Distilling Manipulation Trajectories from Human Videos via Multi-Stage Interaction Reasoning and Taxonomy-Aware Retargeting}},
  author={Guo, Zicheng and Shi, Yitian and Hu, Yu and Han, Zhengqi and Wen, Di and Rayyes, Rania},
  year={2026},
  booktitle={Beyond Teleoperation Workshop at ICRA},
  url={https://openreview.net/forum?id=UDGxEtEZ0k}
}`,
  },
  videohoi2027: {
    citation: "Y. Luo, D. Wen, K. Peng, R. Liu, J. Zheng, Y. Chen, J. Wei, R. Stiefelhagen. Rethinking Video Human-Object Interaction: Set Prediction over Time for Unified Detection and Anticipation. AAAI Conference on Artificial Intelligence (AAAI), 2027. Accepted.",
    bibtex: `@inproceedings{videohoi2027,
  title={{Rethinking Video Human-Object Interaction: Set Prediction over Time for Unified Detection and Anticipation}},
  author={Luo, Yuanhao and Wen, Di and Peng, Kunyu and Liu, Ruiping and Zheng, Junwei and Chen, Yufan and Wei, Jiale and Stiefelhagen, Rainer},
  booktitle={Proceedings of the AAAI Conference on Artificial Intelligence},
  year={2027},
  eprint={2604.10397},
  archivePrefix={arXiv},
  note={Accepted},
  url={https://arxiv.org/abs/2604.10397}
}`,
  },
  impact2026: {
    proceedings: "ACM Multimedia 2026",
    citation: "D. Wen, Z. Zhong, D. Schneider, M. Zaremski, L. Kunzmann, Y. Shi, R. Liu, et al. IMPACT: A Dataset for Multi-Granularity Human Procedural Action Understanding in Industrial Assembly. ACM Multimedia (MM), 2026.",
    bibtex: `@inproceedings{impact2026,
  title={{IMPACT: A Dataset for Multi-Granularity Human Procedural Action Understanding in Industrial Assembly}},
  author={Wen, Di and Zhong, Zeyun and Schneider, David and Zaremski, Manuel and Kunzmann, Linus and Shi, Yitian and Liu, Ruiping and Chen, Yufan and Zheng, Junwei and Li, Jiahang and Hemmerich, Jonas and Tong, Qiyi and Grauberger, Patric and Ajoudani, Arash and Paudel, Danda Pani and Matthiesen, Sven and Deml, Barbara and Beyerer, J{\\"u}rgen and Van Gool, Luc and Stiefelhagen, Rainer and Peng, Kunyu},
  year={2026},
  booktitle={Proceedings of the 34th ACM International Conference on Multimedia},
  pages={17004--17011},
  publisher={Association for Computing Machinery},
  doi={10.1145/3767308.3838649},
  eprint={2604.10409},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2604.10409}
}`,
  },
  sleepstaging2026: {
    citation: "K. Wang, D. Wen, Y. Chen, R. Liu, J. Zheng, J. Wei, K. Yang, R. Stiefelhagen, K. Peng. Towards Multi-Source Domain Generalization for Sleep Staging with Noisy Labels. MLESP Workshop at IEEE BIBM, 2026.",
    bibtex: `@inproceedings{sleepstaging2026,
  title={{Towards Multi-Source Domain Generalization for Sleep Staging with Noisy Labels}},
  author={Wang, Kening and Wen, Di and Chen, Yufan and Liu, Ruiping and Zheng, Junwei and Wei, Jiale and Yang, Kailun and Stiefelhagen, Rainer and Peng, Kunyu},
  year={2026},
  booktitle={International Workshop on Machine Learning for EEG Signal Processing (MLESP) at IEEE BIBM},
  eprint={2604.10009},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2604.10009}
}`,
  },
  proood2026: {
    citation: "Y. Zhang, M. Duan, K. Peng, Y. Wang, D. Wen, D. P. Paudel, L. Van Gool, K. Yang. ProOOD: Prototype-Guided Out-of-Distribution 3D Occupancy Prediction. IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), 2026.",
    bibtex: `@inproceedings{proood2026,
  title={{ProOOD: Prototype-Guided Out-of-Distribution 3D Occupancy Prediction}},
  author={Zhang, Yuheng and Duan, Mengfei and Peng, Kunyu and Wang, Yuhang and Wen, Di and Paudel, Danda Pani and Van Gool, Luc and Yang, Kailun},
  year={2026},
  booktitle={IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR)},
  eprint={2604.01081},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2604.01081}
}`,
  },
  guideDog2026: {
    citation: "R. Liu, J. Zhang, J. Zheng, Y. Chen, P. S. Lee, D. Wen, K. Peng, et al. Not an Obstacle for Dog, but a Hazard for Human: A Co-Ego Navigation System for Guide Dog Robots. IEEE International Conference on Systems, Man, and Cybernetics (SMC), 2026.",
    bibtex: `@inproceedings{guideDog2026,
  title={{Not an Obstacle for Dog, but a Hazard for Human: A Co-Ego Navigation System for Guide Dog Robots}},
  author={Liu, Ruiping and Zhang, Jingqi and Zheng, Junwei and Chen, Yufan and Lee, Peter Seungjune and Wen, Di and Peng, Kunyu and Zhang, Jiaming and Yang, Kailun and Mombaur, Katja and Stiefelhagen, Rainer},
  year={2026},
  booktitle={IEEE International Conference on Systems, Man, and Cybernetics (SMC)},
  eprint={2603.20121},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2603.20121}
}`,
  },
  interedit2026: {
    proceedings: "ECCV 2026",
    citation: "Y. Yang, D. Wen, L. Qi, W. Kong, J. Zheng, R. Liu, Y. Chen, et al. InterEdit: Navigating Text-Guided 3D Dyadic Human Motion Editing. European Conference on Computer Vision (ECCV), 2026.",
    bibtex: `@inproceedings{interedit2026,
  title={{InterEdit: Navigating Text-Guided 3D Dyadic Human Motion Editing}},
  author={Yang, Yebin and Wen, Di and Qi, Lei and Kong, Weitong and Zheng, Junwei and Liu, Ruiping and Chen, Yufan and Wu, Chengzhi and Yang, Kailun and Fu, Yuqian and Paudel, Danda Pani and Van Gool, Luc and Peng, Kunyu},
  year={2026},
  booktitle={European Conference on Computer Vision (ECCV)},
  pages={583--601},
  publisher={Springer Nature Switzerland},
  doi={10.1007/978-3-032-37602-2_33},
  eprint={2603.13082},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2603.13082}
}`,
  },
  m2occ2026: {
    citation:
      "K. Lin, K. Peng, D. Wen, Y. Chen, R. Liu, and K. Yang. M2-Occ: Resilient 3D Semantic Occupancy Prediction for Autonomous Driving with Incomplete Camera Inputs. arXiv preprint arXiv:2603.09737, 2026.",
    bibtex: `@misc{lin2026m2occ,
  title={{M2-Occ}: Resilient {3D} Semantic Occupancy Prediction for Autonomous Driving with Incomplete Camera Inputs},
  author={Lin, K. and Peng, K. and Wen, D. and Chen, Y. and Liu, R. and Yang, K.},
  year={2026},
  eprint={2603.09737},
  archivePrefix={arXiv}
}`,
  },
  whatif2026: {
    citation: "R. Liu, Y. Chen, Y. Zhang, J. Zheng, K. Peng, C. Wu, C. Huang, D. Wen, et al. What if? Emulative Simulation with World Models for Situated Reasoning. European Conference on Computer Vision (ECCV), 2026.",
    bibtex: `@inproceedings{whatif2026,
  title={{What if? Emulative Simulation with World Models for Situated Reasoning}},
  author={Liu, Ruiping and Chen, Yufan and Zhang, Yuheng and Zheng, Junwei and Peng, Kunyu and Wu, Chengzhi and Huang, Chenguang and Wen, Di and Zhang, Jiaming and Yang, Kailun and Stiefelhagen, Rainer},
  year={2026},
  booktitle={European Conference on Computer Vision (ECCV)},
  eprint={2603.06445},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2603.06445}
}`,
  },
  voxels2026: {
    citation: "W. Li, K. Peng, D. Wen, J. Zheng, J. Wei, M. Duan, Y. Zhang, R. Fan, K. Yang. Can we Trust Unreliable Voxels? Exploring 3D Semantic Occupancy Prediction under Label Noise. IEEE/RSJ International Conference on Intelligent Robots and Systems (IROS), 2026.",
    bibtex: `@inproceedings{voxels2026,
  title={{Can we Trust Unreliable Voxels? Exploring 3D Semantic Occupancy Prediction under Label Noise}},
  author={Li, Wenxin and Peng, Kunyu and Wen, Di and Zheng, Junwei and Wei, Jiale and Duan, Mengfei and Zhang, Yuheng and Fan, Rui and Yang, Kailun},
  year={2026},
  booktitle={IEEE/RSJ International Conference on Intelligent Robots and Systems (IROS)},
  eprint={2603.06279},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2603.06279}
}`,
  },
  sgr3_2026: {
    citation: "Z. Wang, R. Liu, Y. Chen, J. Zheng, W. Fan, K. Peng, D. Wen, J. Wei, J. Zhang, R. Stiefelhagen. SGR3 Model: Scene Graph Retrieval-Reasoning Model in 3D. Withdrawn arXiv preprint, 2026.",
    bibtex: `@misc{sgr3_2026,
  title={{SGR3 Model: Scene Graph Retrieval-Reasoning Model in 3D}},
  author={Wang, Zirui and Liu, Ruiping and Chen, Yufan and Zheng, Junwei and Fan, Weijia and Peng, Kunyu and Wen, Di and Wei, Jiale and Zhang, Jiaming and Stiefelhagen, Rainer},
  year={2026},
  eprint={2603.04614},
  archivePrefix={arXiv},
  note={Withdrawn by the authors},
  url={https://arxiv.org/abs/2603.04614}
}`,
  },
  hyperbolic2026: {
    citation:
      "K. Peng, D. Wen, M. S. Sarfraz, Y. Chen, J. Zheng, D. Schneider, K. Yang, J. Wu, et al. Mitigating Label Noise using Prompt-Based Hyperbolic Meta-Learning in Open-Set Domain Generalization. International Journal of Computer Vision 134(3):99, 2026.",
    bibtex: `@article{peng2026mitigatinglabelnoise,
  title={Mitigating Label Noise using Prompt-Based Hyperbolic Meta-Learning in Open-Set Domain Generalization},
  author={Peng, Kunyu and Wen, Di and Sarfraz, Muhammad Saquib and Chen, Yufan and Zheng, Junwei and Schneider, David and Yang, Kailun and Wu, Jiamin and Roitberg, Alina and Stiefelhagen, Rainer},
  journal={International Journal of Computer Vision},
  volume={134},
  number={3},
  pages={99},
  year={2026},
  doi={10.1007/s11263-025-02643-9}
}`,
  },
  refatomnetpp2025: {
    citation: "K. Peng, D. Wen, J. Fu, J. Wu, K. Yang, J. Zheng, R. Liu, et al. RefAtomNet++: Advancing Referring Atomic Video Action Recognition using Multi-Trajectory Semantic Retrieval. arXiv preprint arXiv:2510.16444, 2025.",
    bibtex: `@misc{refatomnetpp2025,
  title={{RefAtomNet++: Advancing Referring Atomic Video Action Recognition using Multi-Trajectory Semantic Retrieval}},
  author={Peng, Kunyu and Wen, Di and Fu, Jia and Wu, Jiamin and Yang, Kailun and Zheng, Junwei and Liu, Ruiping and Chen, Yufan and Fu, Yuqian and Paudel, Danda Pani and Van Gool, Luc and Stiefelhagen, Rainer},
  year={2025},
  eprint={2510.16444},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2510.16444}
}`,
  },
  erelifm2025: {
    citation:
      "K. Peng, D. Wen, K. Yang, J. Fu, Y. Chen, R. Liu, J. Wu, J. Zheng, M. S. Sarfraz, et al. EReLiFM: Evidential Reliability-Aware Residual Flow Meta-Learning for Open-Set Domain Generalization under Noisy Labels. arXiv preprint arXiv:2510.12687, 2025.",
    bibtex: `@misc{peng2025erelifm,
  title={{EReLiFM}: Evidential Reliability-Aware Residual Flow Meta-Learning for Open-Set Domain Generalization under Noisy Labels},
  author={Peng, Kunyu and Wen, Di and Yang, Kailun and Fu, Jia and Chen, Yufan and Liu, Ruiping and Wu, Jiamin and Zheng, Junwei and Sarfraz, M. Saquib and Van Gool, Luc and Paudel, Danda Pani and Stiefelhagen, Rainer},
  year={2025},
  eprint={2510.12687},
  archivePrefix={arXiv}
}`,
  },
  lidarSDG2025: {
    citation: "W. Kong, Z. Zeng, D. Wen, J. Wei, K. Peng, J. M. Goo, J. Boehm, R. Stiefelhagen. Exploring Single Domain Generalization of LiDAR-based Semantic Segmentation under Imperfect Labels. IEEE International Conference on Robotics and Automation (ICRA), 2026.",
    bibtex: `@inproceedings{lidarSDG2025,
  title={{Exploring Single Domain Generalization of LiDAR-based Semantic Segmentation under Imperfect Labels}},
  author={Kong, Weitong and Zeng, Zichao and Wen, Di and Wei, Jiale and Peng, Kunyu and Goo, June Moh and Boehm, Jan and Stiefelhagen, Rainer},
  year={2026},
  booktitle={IEEE International Conference on Robotics and Automation (ICRA)},
  eprint={2510.09035},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2510.09035}
}`,
  },
  segmenttoact2025: {
    proceedings: "ICRA 2026",
    citation: "W. Li, K. Peng, D. Wen, R. Liu, M. Duan, K. Luo, K. Yang. Segment-to-Act: Label-Noise-Robust Action-Prompted Video Segmentation Towards Embodied Intelligence. IEEE International Conference on Robotics and Automation (ICRA), 2026.",
    bibtex: `@inproceedings{segmenttoact2025,
  title={{Segment-to-Act: Label-Noise-Robust Action-Prompted Video Segmentation Towards Embodied Intelligence}},
  author={Li, Wenxin and Peng, Kunyu and Wen, Di and Liu, Ruiping and Duan, Mengfei and Luo, Kai and Yang, Kailun},
  year={2026},
  booktitle={IEEE International Conference on Robotics and Automation (ICRA)},
  pages={16750--16757},
  publisher={IEEE},
  doi={10.1109/ICRA57385.2026.11697040},
  eprint={2509.16677},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2509.16677}
}`,
  },
  mica2026: {
    citation:
      "D. Wen, K. Peng, J. Zheng, Y. Chen, Y. Shi, J. Wei, R. Liu, K. Yang, and R. Stiefelhagen. MICA: Multi-Agent Industrial Coordination Assistant. IEEE International Conference on Robotics and Automation (ICRA), 2026, pp. 14050–14057.",
    bibtex: `@inproceedings{wen2026mica,
  title={{MICA}: Multi-Agent Industrial Coordination Assistant},
  author={Wen, Di and Peng, Kunyu and Zheng, Junwei and Chen, Yufan and Shi, Yitian and Wei, Jiale and Liu, Ruiping and Yang, Kailun and Stiefelhagen, Rainer},
  booktitle={IEEE International Conference on Robotics and Automation (ICRA)},
  year={2026},
  pages={14050--14057},
  publisher={IEEE},
  doi={10.1109/ICRA57385.2026.11696158},
  eprint={2509.15237},
  archivePrefix={arXiv}
}`,
  },
  gear8_2025: {
    citation:
      "D. Wen, J. Zheng, R. Liu, Y. Xu, K. Peng, and R. Stiefelhagen. Snap, Segment, Deploy: A Visual Data and Detection Pipeline for Wearable Industrial Assistants. IEEE International Conference on Systems, Man, and Cybernetics (SMC), 2025, pp. 1270–1276.",
    bibtex: `@inproceedings{wen2025snapsegmentdeploy,
  title={Snap, Segment, Deploy: A Visual Data and Detection Pipeline for Wearable Industrial Assistants},
  author={Wen, Di and Zheng, Junwei and Liu, Ruiping and Xu, Yi and Peng, Kunyu and Stiefelhagen, Rainer},
  booktitle={IEEE International Conference on Systems, Man, and Cybernetics (SMC)},
  year={2025},
  pages={1270--1276},
  publisher={IEEE},
  doi={10.1109/SMC58881.2025.11342511},
  eprint={2507.21072},
  archivePrefix={arXiv}
}`,
  },
  rohoi2025: {
    citation:
      "D. Wen, K. Peng, K. Yang, Y. Chen, R. Liu, J. Zheng, A. Roitberg, D. P. Paudel, et al. RoHOI: Robustness Benchmark for Human-Object Interaction Detection. arXiv preprint arXiv:2507.09111, 2025.",
    bibtex: `@misc{wen2025rohoi,
  title={{RoHOI}: Robustness Benchmark for Human-Object Interaction Detection},
  author={Wen, Di and Peng, Kunyu and Yang, Kailun and Chen, Yufan and Liu, Ruiping and Zheng, Junwei and Roitberg, Alina and Paudel, Danda Pani and Van Gool, Luc and Stiefelhagen, Rainer},
  year={2025},
  eprint={2507.09111},
  archivePrefix={arXiv}
}`,
  },
  hopadiff2025: {
    searchAliases: ["https://proceedings.neurips.cc/paper_files/paper/2025/hash/7175e1dd382dd610c790a9a4b5b83749-Abstract-Conference.html"],
    citation: "K. Peng, J. Huang, X. Huang, D. Wen, J. Zheng, Y. Chen, K. Yang, J. Wu, C. Hao, R. Stiefelhagen. HopaDIFF: Holistic-Partial Aware Fourier Conditioned Diffusion for Referring Human Action Segmentation in Multi-Person Scenarios. Advances in Neural Information Processing Systems 38 (NeurIPS), 2025.",
    bibtex: `@inproceedings{hopadiff2025,
  title={{HopaDIFF: Holistic-Partial Aware Fourier Conditioned Diffusion for Referring Human Action Segmentation in Multi-Person Scenarios}},
  author={Peng, Kunyu and Huang, Junchao and Huang, Xiangsheng and Wen, Di and Zheng, Junwei and Chen, Yufan and Yang, Kailun and Wu, Jiamin and Hao, Chongqing and Stiefelhagen, Rainer},
  year={2025},
  booktitle={Advances in Neural Information Processing Systems},
  volume={38},
  doi={10.52202/085713-2641},
  eprint={2506.09650},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2506.09650}
}`,
  },
  microg2026: {
    citation:
      "D. Wen, L. Qi, K. Peng, K. Yang, F. Teng, A. Luo, J. Fu, Y. Chen, R. Liu, Y. Shi, et al. Go Beyond Earth: Understanding Human Actions and Scenes in Microgravity Environments. International Conference on Learning Representations, pp. 13433-13468, 2026.",
    bibtex: `@inproceedings{wen2026gobeyondearth,
  title={Go Beyond {Earth}: Understanding Human Actions and Scenes in Microgravity Environments},
  author={Wen, Di and Qi, Lei and Peng, Kunyu and Yang, Kailun and Teng, Fei and Luo, Ao and Fu, Jia and Chen, Yufan and Liu, Ruiping and Shi, Yitian and Sarfraz, M. and Stiefelhagen, Rainer},
  booktitle={International Conference on Learning Representations},
  editor={C. Vondrick and B. Hariharan and C. Raffel and L. Pinto and D. Yang and A. Faust},
  volume={2026},
  pages={13433--13468},
  year={2026},
  url={https://proceedings.iclr.cc/paper_files/paper/2026/file/16d01d8b6e017d7c4319857d604a95a8-Paper-Conference.pdf},
  eprint={2506.02845},
  archivePrefix={arXiv}
}`,
  },
  driverNoisy2025: {
    citation:
      "L. Fan, D. Wen, K. Peng, K. Yang, J. Zhang, R. Liu, Y. Chen, J. Zheng, J. Wu, et al. Exploring Video-Based Driver Activity Recognition under Noisy Labels. SMC 2025 / arXiv:2504.11966, 2025.",
    bibtex: `@inproceedings{fan2025driveractivitynoisylabels,
  title={Exploring Video-Based Driver Activity Recognition under Noisy Labels},
  author={Fan, Linjuan and Wen, Di and Peng, Kunyu and Yang, Kailun and Zhang, Jiaming and Liu, Ruiping and Chen, Yufan and Zheng, Junwei and Wu, Jiamin and Han, Xudong and Stiefelhagen, Rainer},
  booktitle={IEEE International Conference on Systems, Man, and Cybernetics},
  year={2025},
  eprint={2504.11966},
  archivePrefix={arXiv}
}`,
  },
  visograsp2025: {
    citation:
      "Y. Shi, D. Wen, G. Chen, E. Welte, S. Liu, K. Peng, R. Stiefelhagen, and R. Rayyes. VISO-Grasp: Vision-Language Informed Spatial Object-centric 6-DoF Active View Planning and Grasping in Clutter and Invisibility. IROS 2025.",
    bibtex: `@inproceedings{shi2025visograsp,
  title={{VISO-Grasp}: Vision-Language Informed Spatial Object-centric {6-DoF} Active View Planning and Grasping in Clutter and Invisibility},
  author={Shi, Y. and Wen, D. and Chen, G. and Welte, E. and Liu, S. and Peng, K. and Stiefelhagen, R. and Rayyes, R.},
  booktitle={IEEE/RSJ International Conference on Intelligent Robots and Systems},
  year={2025},
  eprint={2503.12609},
  archivePrefix={arXiv}
}`,
  },
  graphdoc2025: {
    citation:
      "Y. Chen, R. Liu, J. Zheng, D. Wen, K. Peng, J. Zhang, and R. Stiefelhagen. Graph-based Document Structure Analysis. ICLR 2025 / arXiv:2502.02501.",
    bibtex: `@inproceedings{chen2025graphdoc,
  title={Graph-based Document Structure Analysis},
  author={Chen, Y. and Liu, R. and Zheng, J. and Wen, D. and Peng, K. and Zhang, J. and Stiefelhagen, R.},
  booktitle={International Conference on Learning Representations},
  year={2025},
  url={https://openreview.net/forum?id=Fu0aggezN9},
  eprint={2502.02501},
  archivePrefix={arXiv}
}`,
  },
  graspInvisibility2025: {
    citation:
      "Y. Shi, D. Wen, E. Welte, K. Peng, R. Stiefelhagen, and R. Rayyes. Grasp the Invisibility by Vision-Language guided Active View Planning. ICRA Workshop on Language and Semantics of Task and Motion Planning, 2025 (poster).",
    bibtex: `@misc{shi2025graspinvisibility,
  title={Grasp the Invisibility by Vision-Language guided Active View Planning},
  author={Shi, Yitian and Wen, Di and Welte, Edgar and Peng, Kunyu and Stiefelhagen, Rainer and Rayyes, Rania},
  howpublished={Poster at the {ICRA} Workshop on Language and Semantics of Task and Motion Planning},
  year={2025},
  url={https://dyalab.mines.edu/2025/icra-workshop/2.pdf}
}`,
  },
  refatom2024: {
    searchAliases: ["2407.01872"],
    citation:
      "K. Peng, J. Fu, K. Yang, D. Wen, Y. Chen, R. Liu, J. Zheng, J. Zhang, et al. Referring Atomic Video Action Recognition. European Conference on Computer Vision, pages 166-185, 2024.",
    bibtex: `@inproceedings{peng2024referringatomic,
  title={Referring Atomic Video Action Recognition},
  author={Peng, Kunyu and Fu, Jia and Yang, Kailun and Wen, Di and Chen, Yufan and Liu, Ruiping and Zheng, Junwei and Zhang, Jiaming and Sarfraz, M. Saquib and Stiefelhagen, Rainer and Roitberg, Alina},
  booktitle={European Conference on Computer Vision},
  pages={166--185},
  year={2024},
  doi={10.1007/978-3-031-72655-2_10}
}`,
  },
  ebhds2024: {
    searchAliases: ["2409.17555", "https://papers.nips.cc/paper_files/paper/2024/hash/9b28dbda50ac90dcc73b2ba7d0dd2381-Abstract-Conference.html"],
    citation:
      "K. Peng, D. Wen, K. Yang, A. Luo, Y. Chen, J. Fu, M. S. Sarfraz, A. Roitberg, et al. Advancing Open-Set Domain Generalization Using Evidential Bi-Level Hardest Domain Scheduler. Advances in Neural Information Processing Systems 37, pages 85412-85440, 2024.",
    bibtex: `@inproceedings{peng2024evidentialbilevel,
  title={Advancing Open-Set Domain Generalization Using Evidential Bi-Level Hardest Domain Scheduler},
  author={Peng, Kunyu and Wen, Di and Yang, Kailun and Luo, Ao and Chen, Yufan and Fu, Jia and Sarfraz, M. Saquib and Roitberg, Alina and Stiefelhagen, Rainer},
  booktitle={Advances in Neural Information Processing Systems},
  volume={37},
  pages={85412--85440},
  year={2024}
}`,
  },
  skeletonNoisy2024: {
    searchAliases: ["2403.09975"],
    citation:
      "Y. Xu, K. Peng, D. Wen, R. Liu, J. Zheng, Y. Chen, J. Zhang, A. Roitberg, et al. Skeleton-Based Human Action Recognition with Noisy Labels. IEEE/RSJ International Conference on Intelligent Robots and Systems, 2024.",
    bibtex: `@inproceedings{xu2024skeletonnoisylabels,
  title={Skeleton-Based Human Action Recognition with Noisy Labels},
  author={Xu, Yi and Peng, Kunyu and Wen, Di and Liu, Ruiping and Zheng, Junwei and Chen, Yufan and Zhang, Jiaming and Roitberg, Alina and Yang, Kailun and Stiefelhagen, Rainer},
  booktitle={IEEE/RSJ International Conference on Intelligent Robots and Systems},
  year={2024},
  doi={10.1109/IROS58592.2024.10801681}
}`,
  },
  featfsda2023: {
    citation: "K. Peng, D. Wen, D. Schneider, J. Zhang, K. Yang, M. S. Sarfraz, R. Stiefelhagen, A. Roitberg. Exploring Few-Shot Adaptation for Activity Recognition on Diverse Domains. arXiv preprint arXiv:2305.08420, 2023.",
    bibtex: `@misc{featfsda2023,
  title={{Exploring Few-Shot Adaptation for Activity Recognition on Diverse Domains}},
  author={Peng, Kunyu and Wen, Di and Schneider, David and Zhang, Jiaming and Yang, Kailun and Sarfraz, M. Saquib and Stiefelhagen, Rainer and Roitberg, Alina},
  year={2023},
  eprint={2305.08420},
  archivePrefix={arXiv},
  url={https://arxiv.org/abs/2305.08420}
}`,
  },
};

function citationIdentifier(value) {
  let token = value.toLowerCase().replace(/^(arxiv|doi):\s+/, '$1:');
  if (/\s/.test(token)) return null;
  if (/^(?:https?:\/\/)?(?:(?:www|dx|export)\.)?(?:arxiv|doi)\.org\//.test(token)) {
    try {
      const url = new URL(token.startsWith('http') ? token : 'https://' + token);
      token = decodeURIComponent(url.pathname).toLowerCase().replace(/\/$/, '');
      token = url.hostname.endsWith('arxiv.org')
        ? token.replace(/^\/(?:abs|pdf|html)\//, 'arxiv:') : 'doi:' + token.slice(1);
    } catch {
      return null;
    }
  }
  token = token.replace(/[.,;]$/, '');
  const arxiv = token.match(/^(?:arxiv:)?(\d{4}\.\d{4,5})(?:v\d+)?(?:\.pdf)?$/);
  if (arxiv) return 'arxiv:' + arxiv[1];
  const doi = token.match(/^(?:doi:)?(10\.\d{4,9}\/\S+)$/);
  if (doi) return 'doi:' + doi[1];
  if (!/^https?:\/\//i.test(value)) return null;
  try {
    const url = new URL(value);
    if (url.host === 'openreview.net' && /^\/(?:forum|pdf)$/.test(url.pathname)) {
      const id = url.searchParams.get('id');
      return id ? 'openreview:' + id : null;
    }
    if (url.host === 'proceedings.iclr.cc' || url.host === 'papers.nips.cc' || url.host === 'proceedings.neurips.cc') {
      const paper = url.pathname.match(/^\/paper_files\/paper\/(\d{4})\/(?:file|hash)\/([a-f0-9]{32})-(?:Paper-Conference\.pdf|Abstract-Conference\.html)$/);
      if (paper) return [url.host === 'proceedings.iclr.cc' ? 'iclr' : 'neurips', paper[1], paper[2]].join(':');
    }
    if (url.host === 'publikationen.bibliothek.kit.edu' || url.host === 'dyalab.mines.edu') {
      return url.origin + url.pathname;
    }
    return null;
  } catch {
    return null;
  }
}

// Index public BibTeX identifiers and additional links from the publication list.
function buildCitationIndex() {
  const citationIndex = new Map();
  for (const [key, entry] of Object.entries(citations)) {
    const sources = [...entry.bibtex.matchAll(/^\s*(?:eprint|doi|url)=\{([^}]+)\}/gm)].map(match => match[1]);
    if (entry.searchAliases) sources.push(...entry.searchAliases);
    for (const source of sources) {
      const id = citationIdentifier(source);
      if (!id) continue;
      if (!citationIndex.has(id)) citationIndex.set(id, key);
      else if (citationIndex.get(id) !== key) citationIndex.set(id, null);
    }
  }
  return citationIndex;
}

function citationDoi(key) {
  return citations[key]?.bibtex.match(/^\s*doi=\{(10\.\d{4,9}\/[^\s}]+)\}/m)?.[1];
}

function expandVenueQuery(value, venueCodes, classifiedVenues) {
  // Expand venue shorthand only, keeping project names and identifiers intact.
  function expandVenue(match, space, code, year) {
    return venueCodes.has(code) ? space + code + ' 20' + year : match;
  }

  function expandWorkshop(match, space, code, year) {
    if (!classifiedVenues.has(code.toUpperCase())) return match;
    return space + code + ' workshop' + (year ? ' 20' + year : '');
  }

  return value
    .replace(/(^|\s)workshops(?=\s|$)/g, '$1workshop')
    .replace(/(^|\s)acm-?mm(?=$|[\s'\u2019\d-])/g, '$1acm mm')
    .replace(/(^|\s)([a-z]+)\s*['\u2019-]?(?:20)?(\d{2})(?=\s|$)/g, expandVenue)
    // Expand ECCVW, ICRA W '25 and ICRA2026W only for known venues.
    .replace(/(^|\s)([a-z]+)[-\s]?w\s*['\u2019-]?(?:20)?(\d{2})(?=\s|$)/g, expandWorkshop)
    .replace(/(^|\s)([a-z]+)\s*['\u2019-]?(?:20)?(\d{2})w(?=\s|$)/g, expandWorkshop)
    .replace(/(^|\s)([a-z]+)-?w(?=\s|$)/g, (match, space, code) => expandWorkshop(match, space, code));
}

// The site's BibTeX templates use either one or two pairs of braces for titles.
function citationTitle(key) {
  // BibTeX case protection is not part of the title displayed on the site.
  const title = citations[key]?.bibtex.match(/^\s*title=\{(.+)\},/m)?.[1];
  return title?.replace(/[{}]/g, "") || "";
}

// Rebuild only a known public demo and validated frame, never the visitor's pasted URL.
function demoReference(linked) {
  const work = linked?.work;
  if (!work || work.key !== linked.id || linked.comparison) return null;
  return demoClip(work, linked.moment?.[0]);
}

function demoClip(work, moment) {
  const query = new URLSearchParams(moment);
  const time = Number(query.get("t"));
  // The public duration is shown in whole seconds; keep frames in the last partial second.
  if (Math.floor(time) > work.duration) return null;
  const position = demoPosition(work.id, time);
  const view = query.get("view");
  const area = view && demoFrameAt(work.id, time)?.views.find(item => item[2] === view);
  const chapter = moment && work.chapters.findLast(item => item.time <= time);
  const detail = area ? area[0] + ": " + area[1] : chapter?.label;
  const label = work.name + (moment ? " " + position.label : "") + (detail ? " · " + detail : "");
  const params = work.id + (moment ? "&" + moment : "");
  return {name: work.name, label, params, url: "https://diwen.ai/demos.html#" + params};
}

const paperLink = (key, clip) => "?paper=" + encodeURIComponent(key) + (clip ? "&demo=" + clip.params : "") + "#message";

let showPaperCode, createPaperShare, currentDemoClip;
const citeButtons = document.querySelectorAll("[data-cite-key]");

if (citeButtons.length) {
  const dialog = document.createElement("dialog");
  dialog.className = "cite-dialog";
  dialog.setAttribute("aria-labelledby", "cite-modal-title");
  dialog.innerHTML = `
    <div class="cite-dialog-header">
      <h2 id="cite-modal-title">Citation</h2>
      <a class="cite-discuss" aria-label="Discuss this paper" title="Discuss this paper">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="17" height="17" aria-hidden="true">
          <rect width="20" height="16" x="2" y="4" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
        <span>Discuss</span>
      </a>
      <button class="cite-link" type="button" aria-label="Copy link to this publication" title="Copy link to this publication">
        <img src="assets/icons/link.svg" alt="" width="17" height="17">
        <span>Copy link</span>
      </button>
      <button class="cite-qr icon-button" type="button" aria-label="Show publication QR code" title="Show publication QR code" aria-haspopup="dialog">
        <img src="assets/icons/qr-code.svg" alt="" width="19" height="19">
      </button>
      <button class="cite-close" type="button" aria-label="Close citation" title="Close citation" autofocus>
        <img src="assets/icons/x.svg" alt="" width="20" height="20">
      </button>
    </div>
    <div class="cite-body" role="region" aria-label="Reference and BibTeX" tabindex="0">
      <input class="cite-url" type="url" aria-label="Publication link" readonly hidden>
      <a class="cite-frame" hidden><img class="ui-icon" src="assets/icons/play.svg" alt="" width="16" height="16"><span></span></a>
      <p class="cite-text"></p>
      <pre class="cite-bibtex"></pre>
    </div>
    <div class="cite-actions">
      <span class="cite-status" role="status"></span>
      <a class="cite-save" aria-label="Download BibTeX file" title="Download BibTeX file">
        <img src="assets/icons/download.svg" alt="" width="18" height="18">
        <span>.bib</span>
      </a>
      <button class="cite-plain" type="button" title="Copy citation as plain text">Copy citation</button>
      <button class="cite-copy" type="button">Copy BibTeX</button>
    </div>`;
  document.body.append(dialog);

  const code = document.createElement("dialog");
  code.className = "share-card paper-code";
  code.setAttribute("aria-labelledby", "paper-code-heading");
  code.setAttribute("aria-describedby", "paper-code-title");
  code.innerHTML = `
    <form method="dialog">
      <button class="icon-button" aria-label="Close publication QR code" title="Close" autofocus>
        <img src="assets/icons/x.svg" alt="" width="18" height="18">
      </button>
    </form>
    <button type="button" class="icon-button paper-code-copy" aria-label="Copy publication link" title="Copy publication link">
      <img src="assets/icons/copy.svg" alt="" width="18" height="18">
      <span aria-hidden="true" hidden>&#10003;</span>
    </button>
    <span class="visually-hidden" role="status"></span>
    <div class="share-identity">
      <h2 class="share-name" id="paper-code-heading">Publication</h2>
      <div class="qr-options" role="radiogroup" aria-label="Share destination" hidden></div>
    </div>
    <div class="share-codes">
      <canvas width="820" height="820" role="img" aria-label="Publication QR code"></canvas>
    </div>
    <div class="share-details"><a id="paper-code-title"></a></div>`;
  document.body.append(code);

  const body = dialog.querySelector(".cite-body");
  const text = dialog.querySelector(".cite-text");
  const bib = dialog.querySelector(".cite-bibtex");
  const save = dialog.querySelector(".cite-save");
  const copy = dialog.querySelector(".cite-copy");
  const plain = dialog.querySelector(".cite-plain");
  const discuss = dialog.querySelector(".cite-discuss");
  const frame = dialog.querySelector(".cite-frame");
  const link = dialog.querySelector(".cite-link");
  const destinations = code.querySelector(".qr-options");
  const codeCopy = code.querySelector(".paper-code-copy");
  const codeStatus = code.querySelector('[role="status"]');
  const copyButtons = [plain, copy, link, codeCopy];
  const url = dialog.querySelector(".cite-url");
  const status = dialog.querySelector(".cite-status");
  let trigger, triggerHash, resetTimer, publicationUrl;
  let request = 0;

  const qr = dialog.querySelector(".cite-qr");
  let loadingQr;
  function loadQr(priority = "auto") {
    if (window.QrCreator) return Promise.resolve();
    if (loadingQr) return loadingQr;
    loadingQr = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.fetchPriority = priority;
      script.src = "assets/js/qr-creator.min.js";
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
    return loadingQr;
  }

  // Prepare offline sharing after parsing. The demo page already loads this library with defer.
  document.addEventListener("DOMContentLoaded", () => {
    loadQr("low").catch(() => { loadingQr = null; });
  });

  // Read the current actions on open: searches can deep-link the demo to a specific frame.
  function paperResources(actions) {
    if (!actions) return [];
    const resources = [];
    const pdf = Array.from(actions.querySelectorAll("a[href]")).find(a => a.type === "application/pdf" || a.textContent.trim() === "PDF");
    const demo = actions.querySelector('a[href^="demos.html#"]');
    if (pdf) resources.push([pdf.textContent.trim(), pdf.href]);
    if (demo) resources.push(["Demo", "https://diwen.ai/demos.html" + demo.hash]);
    return resources;
  }

  // One card for citation links and named figure views. Keep its copy target in sync with the QR.
  let selectCodeLink;
  showPaperCode = async ({button, href, label, isCurrent, onError, selectLink, project, kind = selectLink ? "Figure" : "Publication", resources = []}) => {
    if (button.hasAttribute("aria-disabled")) return;
    button.setAttribute("aria-disabled", "true");
    try {
      await loadQr();
      if (!isCurrent()) return;
      const title = code.querySelector("a");
      title.target = selectLink ? "_blank" : "_self";
      title.rel = "noopener";
      code.querySelector("h2").textContent = project || kind;
      code.querySelector("form button").setAttribute("aria-label", "Close " + kind.toLowerCase() + " QR code");
      const canvas = code.querySelector("canvas");
      function draw(name, target, caption = label) {
        title.textContent = caption;
        const description = name.endsWith("PDF") ? name : name.toLowerCase();
        QrCreator.render({
          text: target, size: 820, quiet: 4, radius: 0, ecLevel: "M", background: "#fff"
        }, canvas);
        title.href = target;
        selectCodeLink = selectLink && (() => selectLink(target, description));
        codeCopy.title = "Copy " + description + " link";
        codeCopy.setAttribute("aria-label", codeCopy.title);
        canvas.setAttribute("aria-label", name + " QR code");
      }
      destinations.replaceChildren();
      destinations.hidden = !resources.length;
      if (resources.length) {
        for (const [name, target, caption] of [[kind, href], ...resources]) {
          const option = document.createElement("label");
          const radio = document.createElement("input");
          radio.type = "radio";
          radio.name = "paper-destination";
          radio.value = name;
          radio.checked = name === kind;
          radio.addEventListener("change", () => {
            // A delayed clipboard response must not confirm a different selection.
            request++;
            copyButtons.forEach(control => control.removeAttribute("aria-disabled"));
            clearTimeout(resetTimer);
            resetCodeCopy();
            draw(name, target, caption);
          });
          option.append(radio, name === "Publication" ? "Entry" : name);
          destinations.append(option);
        }
      }
      draw(kind, href);
      button.focus({preventScroll: true});
      code.showModal();
      code.scrollTop = 0;
    } catch {
      loadingQr = null;
      if (isCurrent()) onError();
    } finally {
      button.removeAttribute("aria-disabled");
    }
  };

  qr.addEventListener("click", () => {
    if (copy.hasAttribute("aria-disabled")) return;
    const id = request;
    clearTimeout(resetTimer);
    status.textContent = "";
    showPaperCode({
      button: qr, href: publicationUrl, label: citationTitle(trigger.dataset.citeKey) || publicationUrl,
      resources: paperResources(trigger.closest(".citation-actions")),
      isCurrent: () => dialog.open && request === id,
      onError: () => { status.textContent = "QR code unavailable. Use Copy link."; }
    });
  });
  function resetCodeCopy() {
    codeCopy.querySelector("img").hidden = false;
    codeCopy.querySelector("span").hidden = true;
    codeStatus.textContent = "";
  }
  code.addEventListener("close", () => {
    if (code.open) return;
    selectCodeLink = null;
    if (codeCopy.hasAttribute("aria-disabled")) {
      request++;
      copyButtons.forEach(control => control.removeAttribute("aria-disabled"));
    }
    resetCodeCopy();
  });
  code.querySelector("a").addEventListener("click", () => {
    if (selectCodeLink) return;
    code.close();
    dialog.close();
  });

  // Standalone share buttons use the same destinations and manual copy fallback.
  function createShare(row, {project, label, kind, href, className, resources}) {
    const share = qr.cloneNode(true);
    share.className = className;
    const subject = kind === "Topic" ? label + " (" + project + ")" : project || label;
    share.title = "Share " + subject + " by QR code";
    share.setAttribute("aria-label", share.title);

    function selectLink(target = href, description = kind.toLowerCase()) {
      const field = document.createElement("input");
      field.className = "cite-url";
      field.type = "url";
      field.value = target;
      field.readOnly = true;
      field.setAttribute("aria-label", (project || label) + " " + description + " link to copy");
      field.addEventListener("blur", () => field.remove(), {once: true});
      if (kind === "Topic") row.append(field);
      else row.after(field);
      field.focus();
      field.select();
    }

    share.addEventListener("click", () => {
      share.focus({preventScroll: true});
      showPaperCode({
        button: share, href, kind, project, resources: resources(), label,
        isCurrent: () => document.activeElement === share,
        onError: selectLink, selectLink
      });
    });
    return share;
  }

  createPaperShare = (cite, row, project) => {
    const key = cite.dataset.citeKey;
    return createShare(row, {
      project, label: citationTitle(key),
      kind: project ? "Overview" : "Publication",
      href: project ? "https://diwen.ai/#" + row.closest(".publication").id
        : "https://diwen.ai/publications.html#" + key,
      className: project ? "icon-button selected-qr" : "archive-qr",
      resources: () => paperResources(cite.closest(".paper-links, .citation-actions"))
    });
  };

  for (const row of document.querySelectorAll("#research .topic-heading")) {
    const topic = row.parentElement;
    const paper = topic.querySelector("[data-topic-paper]");
    const frame = topic.querySelector("[data-topic-frame]");
    if (!paper || !frame) continue;
    const project = paper.textContent.trim();
    row.append(createShare(row, {
      project, label: topic.querySelector("h2, h3").textContent,
      kind: "Topic", href: "https://diwen.ai/#" + (topic.id || "research"),
      className: "icon-button topic-qr",
      resources: () => [
        ["Paper", "https://diwen.ai/publications.html" + paper.hash, project + " paper"],
        ["Frame", "https://diwen.ai/demos.html" + frame.hash, frame.dataset.topicFrame]
      ]
    }));
  }

  // The homepage overview includes the figure and explanation, unlike the citation permalink.
  for (const link of document.querySelectorAll(".selected-index a")) {
    const article = document.getElementById(link.hash.slice(1));
    const cite = article?.querySelector("[data-cite-key]");
    const venue = article?.querySelector(".paper-venue");
    const heading = article?.querySelector("h3");
    if (!cite || !venue || !heading) continue;
    const row = document.createElement("div");
    row.className = "selected-meta";
    venue.before(row);
    row.append(venue, heading, createPaperShare(cite, row, link.textContent.trim()));
  }

  citeButtons.forEach(button => {
    const title = citationTitle(button.dataset.citeKey);
    if (title) button.setAttribute("aria-label", "Cite " + title);
    button.setAttribute("aria-haspopup", "dialog");
    button.addEventListener("click", () => {
      const key = button.dataset.citeKey;
      const entry = citations[key];
      if (!entry) return;
      trigger = button;
      triggerHash = location.hash;
      request++;
      qr.removeAttribute("aria-disabled");
      clearTimeout(resetTimer);
      status.textContent = "";
      copyButtons.forEach(control => control.removeAttribute("aria-disabled"));
      url.hidden = true;
      publicationUrl = "https://diwen.ai/publications.html#" + key;
      // The row also reflects a demo pasted into search, independent of the address bar.
      const demo = button.closest(".citation-actions")?.querySelector('a[href^="demos.html#"][href*="&t="]');
      const linked = demo && typeof researchLink === "function" && researchLink("https://diwen.ai/demos.html" + demo.hash);
      const clip = linked?.id === key && linked.moment ? demoReference(linked) : currentDemoClip?.(key);
      discuss.href = "collaborate.html" + paperLink(key, clip);
      discuss.title = clip ? "Discuss this paper and " + clip.label : "Discuss this paper";
      discuss.setAttribute("aria-label", discuss.title);
      frame.hidden = !clip;
      frame.querySelector("span").textContent = clip?.label || "";
      if (clip) frame.href = "demos.html#" + clip.params;
      else frame.removeAttribute("href");
      const paper = citationTitle(key);
      const start = paper ? entry.citation.indexOf(paper) : -1;
      if (start >= 0) {
        const heading = document.createElement("strong");
        heading.id = "cite-paper-title";
        heading.textContent = paper;
        text.replaceChildren(entry.citation.slice(0, start), heading, entry.citation.slice(start + paper.length));
        dialog.setAttribute("aria-describedby", heading.id);
      } else {
        text.textContent = entry.citation;
        dialog.removeAttribute("aria-describedby");
      }
      const doi = citationDoi(key);
      if (doi && !entry.citation.includes(doi)) {
        const resolver = document.createElement("a");
        resolver.href = "https://doi.org/" + doi;
        resolver.append("https://doi.org/", document.createElement("wbr"), doi);
        text.append(" ", resolver);
      }
      bib.textContent = entry.bibtex;
      save.href = "data:application/x-bibtex;charset=utf-8," + encodeURIComponent(entry.bibtex);
      save.download = key + ".bib";
      dialog.showModal();
      document.body.classList.add("modal-open");
      body.scrollTop = 0;
    });
  });

  dialog.querySelector(".cite-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  dialog.addEventListener("close", () => {
    if (dialog.open) return;
    if (!selectCodeLink) code.close();
    document.body.classList.remove("modal-open");
    clearTimeout(resetTimer);
    // Native restoration may already have run and the reader may have tabbed on.
    if (location.hash === triggerHash && document.activeElement === document.body) {
      trigger?.focus({preventScroll: true});
    }
  });

  function selectReference(source) {
    body.focus({preventScroll: true});
    body.scrollTop = 0;
    if (source === bib) body.scrollTop = bib.getBoundingClientRect().top - body.getBoundingClientRect().top;
    const selection = window.getSelection();
    selection?.selectAllChildren(source);
    return selection?.toString() === source.textContent;
  }

  async function copyReference(event) {
    if (copy.hasAttribute("aria-disabled")) return;
    const fromCode = event.currentTarget === codeCopy;
    const isLink = fromCode || event.currentTarget === link;
    const href = fromCode ? code.querySelector("a").href : publicationUrl;
    const source = event.currentTarget === plain ? text : bib;
    const id = ++request;
    clearTimeout(resetTimer);
    copyButtons.forEach(control => control.setAttribute("aria-disabled", "true"));
    if (fromCode) resetCodeCopy();
    const feedback = fromCode ? codeStatus : status;
    feedback.textContent = "Copying...";
    let copied = false;
    try {
      if (navigator.clipboard?.writeText && window.isSecureContext) {
        await navigator.clipboard.writeText(isLink ? href : source.textContent);
        copied = true;
      } else if (!isLink && selectReference(source)) {
        copied = document.execCommand?.("copy") === true;
      }
    } catch {
      // Offer manual selection below when clipboard access is blocked.
    }

    // Do not announce a late response in another paper's dialog.
    if (request !== id || !(fromCode ? code : dialog).open) return;
    copyButtons.forEach(control => control.removeAttribute("aria-disabled"));
    url.hidden = true;
    if (copied && fromCode) {
      codeCopy.querySelector("img").hidden = true;
      codeCopy.querySelector("span").hidden = false;
      codeStatus.textContent = "Link copied";
      resetTimer = setTimeout(resetCodeCopy, 1800);
    } else if (copied) {
      status.textContent = isLink ? "Link copied" : source === text ? "Citation copied" : "BibTeX copied";
      resetTimer = setTimeout(() => { status.textContent = ""; }, 1800);
    } else if (isLink) {
      if (fromCode) {
        code.close();
        if (selectCodeLink) return selectCodeLink();
      }
      url.value = href;
      url.setAttribute("aria-label", fromCode ? codeCopy.title : "Publication link");
      url.hidden = false;
      body.scrollTop = 0;
      url.focus({preventScroll: true});
      url.select();
      status.textContent = "Copy failed. Link selected.";
    } else if (source === text) {
      status.textContent = selectReference(text) ? "Copy failed. Citation selected." : "Select the citation to copy it.";
    } else {
      status.textContent = selectReference(bib) ? "Copy failed. BibTeX selected." : "Copy failed. Download the .bib file.";
    }
  }
  copyButtons.forEach(control => control.addEventListener("click", copyReference));
}

const inquiryTemplate = document.querySelector("#inquiry-template");
const inquiryEmail = document.querySelector("#inquiry-email");
const collaborationForm = inquiryTemplate?.content.querySelector("#collaboration-form");

if (collaborationForm && inquiryEmail) {
  const recipient = inquiryEmail.textContent.trim();
  const includePaper = collaborationForm.elements.includePaper;
  // Subject phrases only. Keep the published titles in the draft and paper picker.
  const subjectTopics = new Map([
    ["trajectoryTransfer2026", "Human-to-robot trajectory transfer"],
    ["defectDetection2026", "Defect detection in circular production"],
    ["workload2027", "Cognitive workload in industrial settings"],
    ["scribbleRobustness2026", "Scribble-supervised segmentation"],
    ["hyperbolic2026", "Label noise in hyperbolic meta-learning"],
    ["lidarSDG2025", "LiDAR segmentation with imperfect labels"],
    ["voxels2026", "Label noise in 3D occupancy prediction"],
    ["latentActions2026", "Temporal structure in latent action models"],
    ["egogears2026", "EgoGears"],
    ["sleepstaging2026", "Sleep staging with noisy labels"],
    ["lidarHallu2026", "Spatial and temporal reasoning in LiDAR"],
    ["whatif2026", "World models for situated reasoning"],
    ["graspInvisibility2025", "Active view planning for grasping"],
    ["driverNoisy2025", "Driver activity recognition with noisy labels"],
    ["guideDog2026", "Navigation for guide dog robots"]
  ]);
  const includeDemo = collaborationForm.elements.includeDemo;
  let paper, demo;
  function draft() {
    const formData = new FormData(collaborationForm);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const affiliation = String(formData.get("affiliation") || "").trim();
    const topic = String(formData.get("topic") || "Research collaboration").trim();
    const message = String(formData.get("message") || "").trim();

    const reference = includePaper?.checked ? paper : null;
    const clip = includeDemo?.checked ? demo : null;
    const focus = reference ? subjectTopics.get(reference.key) || reference.name : clip?.name;
    const subjectLine = topic === "Research collaboration"
      ? focus || "Joint research inquiry"
      : topic + (focus ? ": " + focus : "");
    const subject = "[Collaboration] " + subjectLine;
    const signature = [name, affiliation, email].filter(Boolean).join("\n");
    const paperDetails = reference ? `Paper: ${reference.title}\n${reference.url}` : "";
    const demoDetails = clip ? "Demo: " + clip.label + "\n" + clip.url : "";
    const body = [message, paperDetails, demoDetails, signature].filter(Boolean).join("\n\n");
    const text = [`To: ${recipient}\nSubject: ${subject}`, body].filter(Boolean).join("\n\n");
    return {recipient, subject, body, text};
  }

  function emailLink({subject, body}) {
    const params = new URLSearchParams({subject, body: body.replaceAll("\n", "\r\n")});
    return `mailto:${recipient}?${params.toString().replaceAll("+", "%20")}`;
  }

  collaborationForm.addEventListener("submit", (event) => {
    event.preventDefault();
    window.location.href = emailLink(draft());
  });

  // Keep the address copyable without exposing a draft in the link itself.
  const recipientLink = collaborationForm.querySelector(".draft-recipient a");
  recipientLink.title = "Open this draft in your email app";
  recipientLink.setAttribute("aria-label", recipient + ": open this draft in your email app");
  recipientLink.addEventListener("click", event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    collaborationForm.requestSubmit();
  });

  // Native selects crop long values on narrow screens. Let the displayed label wrap.
  const topic = collaborationForm.elements.topic;
  const topicLabel = collaborationForm.querySelector(".topic-label");
  if (topicLabel) {
    const updateTopic = () => { topicLabel.textContent = topic.selectedOptions[0].textContent; };
    topic.addEventListener("change", updateTopic);
    window.addEventListener("pageshow", updateTopic);
    updateTopic();
  }

  for (const link of document.querySelectorAll(".inquiry-options a")) {
    link.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      if (topic.value === link.dataset.inquiry) return;
      topic.value = link.dataset.inquiry;
      topic.dispatchEvent(new Event("input", {bubbles: true}));
      topic.dispatchEvent(new Event("change", {bubbles: true}));
    });
  }

  if (includePaper) {
    const field = includePaper.closest(".draft-reference");
    const referenceLink = field.querySelector("a");
    const toggle = collaborationForm.querySelector(".paper-toggle");
    const picker = collaborationForm.querySelector("#paper-picker");
    const names = new Map();
    // First name is the project label; additional archive aliases are searchable.
    const aliases = {
      videohoi2027: "HOI-DA",
      ocwm2026: "OCWM",
      egoproof2026: "EgoProof",
      rolo2026: "ROLO",
      hact2026: "HACT",
      microg2026: "MicroG-4M",
      refatomnetpp2025: "RefAVA++",
      gear8_2025: "Gear8",
      graphdoc2025: "GraphDoc",
      refatom2024: "RefAtomNet RAVAR",
      ebhds2024: "EBiL-HaDS",
      skeletonNoisy2024: "NoiseEraSAR",
      featfsda2023: "RelaMiX FeatFSDA FSDA-AR"
    };
    const message = document.getElementById("message");
    includePaper.autocomplete = "off";
    function setPickerOpen(open) {
      picker.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
      if (!open) picker.querySelector("input").value = "";
    }

    function paperName(key, title) {
      return names.get(key) || aliases[key]?.split(" ")[0] || title.split(": ")[0];
    }

    function selectPaper(key, clip) {
      const title = key && Object.hasOwn(citations, key) ? citationTitle(key) : null;
      const name = title && paperName(key, title);
      paper = name ? {key, name, title, url: "https://diwen.ai/publications.html#" + key} : null;
      const shortName = paper && name !== title && name.length <= 24;
      field.querySelector("label span").textContent = shortName ? "Include paper: " + name : "Include paper";
      referenceLink.querySelector("span").textContent = title || "";
      if (paper) referenceLink.href = "publications.html#" + key;
      else referenceLink.removeAttribute("href");
      field.hidden = !paper;
      if (toggle) toggle.querySelector("span").textContent = paper ? "Change paper" : "Add paper";
      if (picker && !picker.hidden) setPickerOpen(false);
      includePaper.checked = Boolean(paper && !history.state?.omitPaper);
      if (includeDemo) {
        demo = paper && clip;
        const row = includeDemo.closest(".draft-demo");
        row.hidden = !demo;
        includeDemo.checked = Boolean(demo && !history.state?.omitDemo);
        const link = row.querySelector("a");
        link.querySelector("span").textContent = demo?.label || "";
        if (demo) link.href = demo.url;
        else link.removeAttribute("href");
      }
      includePaper.dispatchEvent(new Event("input", {bubbles: true}));
    }

    function choosePaper(key, clip) {
      const href = paperLink(key, clip);
      // Keep the live form intact while giving new tabs a self-contained link.
      try {
        if (location.search + location.hash !== href) history.pushState(null, "", href);
        else history.replaceState({...history.state, omitPaper: false, omitDemo: false}, "");
      } catch {
        // A denied history update must not discard the visitor's message.
      }
      selectPaper(key, clip);
    }

    function restorePaper() {
      const params = new URLSearchParams(location.search);
      const key = params.get("paper");
      let clip;
      if (params.has("demo") && typeof researchLink === "function") {
        const id = params.get("demo");
        const time = params.has("t") ? "&t=" + params.get("t") : "";
        const view = params.has("view") ? "&view=" + params.get("view") : "";
        const linked = researchLink("https://diwen.ai/demos.html#" + id + time + view);
        if (linked?.work?.id === id && linked.id === key) clip = demoReference(linked);
      }
      selectPaper(key, clip);
    }
    // Only the checkbox preference belongs to a history entry, never the draft.
    function saveChoices() {
      try {
        history.replaceState({...history.state, omitPaper: !includePaper.checked, omitDemo: !includeDemo?.checked}, "");
      } catch {
        // The current draft still reflects the checkbox in restricted browsers.
      }
    }
    includePaper.addEventListener("change", saveChoices);
    includeDemo?.addEventListener("change", saveChoices);

    const arrow = document.querySelector("#draft-link img");
    for (const link of document.querySelectorAll(".inquiry-topics .research-papers a")) {
      const key = link.hash.slice(1);
      const name = link.textContent.trim();
      names.set(key, name);
      const discuss = document.createElement("a");
      discuss.className = "discuss-paper";
      discuss.href = paperLink(key);
      discuss.setAttribute("aria-label", "Discuss " + name);
      discuss.textContent = "Discuss";
      if (arrow) discuss.append(arrow.cloneNode());
      discuss.addEventListener("click", event => {
        if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        choosePaper(key);
        message.focus({preventScroll: true});
        message.scrollIntoView();
      });
      link.after(discuss);
    }
    if (picker && toggle) {
      const search = picker.querySelector("input");
      const status = picker.querySelector('[role="status"]');
      const matches = picker.querySelector(".paper-matches");
      const normalize = value => value.toLowerCase().replace(/[^\p{L}\p{N}+]/gu, "");
      // Match the published year, not the preprint year embedded in some archive keys.
      const venueNames = new Map([
        ["Advances in Neural Information Processing Systems", "NeurIPS"],
        ["European Conference on Computer Vision", "ECCV"],
        ["International Conference on Learning Representations", "ICLR"],
        ["International Journal of Computer Vision", "IJCV"],
        ["IEEE/RSJ International Conference on Intelligent Robots and Systems", "IROS"],
        ["IEEE International Conference on Systems, Man, and Cybernetics", "SMC"]
      ]);
      const venueCodes = new Set();
      const classifiedVenues = new Set();
      function publicationInfo({bibtex}) {
        const fields = Object.fromEntries([...bibtex.matchAll(/^\s*(\w+)=\{(.+)\},?$/gm)]
          .map(([, key, value]) => [key, value.replace(/[{}]/g, "")]));
        const {year, note = ""} = fields;
        const venue = fields.booktitle || fields.journal || fields.howpublished || "";
        const workshop = /\bWorkshop\b/.test(venue);
        const code = workshop ? venue.match(/\b(?:ICRA|ECCV|BIBM)\b/)?.[0]
          : venueNames.get(venue) || venue.match(/\((\w+)\)$/)?.[1] ||
            (venue.includes("ACM International Conference on Multimedia") ? "MM" : venue.includes("AAAI") ? "AAAI" : "");
        if (workshop && code) classifiedVenues.add(code);
        const source = code === "MM" ? "ACM Multimedia" : code || venue || fields.archivePrefix ||
          (note.includes("KITopen") ? "KITopen preprint" : "");
        const presentation = note.match(/presented at ([A-Z]+) \d{4}/)?.[1];
        const status = note.startsWith("Withdrawn") ? "Withdrawn" : note === "Accepted" ? "Accepted"
          : presentation ? "Presented at " + presentation : "";
        const event = workshop && venue.match(/\(([A-Z]+)\)/)?.[1];
        const info = [event, source, workshop && "Workshop", year, status && "· " + status].filter(Boolean).join(" ");
        const terms = new Set(info.toLowerCase().match(/[a-z]+/g));
        for (const name of [code, event, presentation]) {
          if (!name) continue;
          venueCodes.add(name.toLowerCase());
          terms.add(name.toLowerCase());
        }
        return {info, terms, workshop, year};
      }

      const papers = Object.keys(citations).map(key => {
        const title = citationTitle(key);
        const alias = aliases[key];
        const label = alias ? alias + " · " + title : title;
        return {key, label, name: normalize(paperName(key, title)), text: normalize(label), ...publicationInfo(citations[key])};
      });

      function filterPapers() {
        const input = search.value.trim();
        // Resolve only public archive keys and demo coordinates.
        const linked = typeof researchLink === "function" && researchLink(publisherQuery(input));
        const expanded = expandVenueQuery(input.toLowerCase(), venueCodes, classifiedVenues);
        const words = expanded.match(/[\p{L}\p{N}+]+/gu) || [];
        const query = words.join("");
        const venue = words.find(word => venueCodes.has(word));
        const track = words.some(word => classifiedVenues.has(word.toUpperCase()));
        const results = linked?.topic ? papers.filter(item => linked.topic.includes(item.key))
          : linked?.id ? papers.filter(item => item.key === linked.id)
          : papers.filter(item => words.every(word => {
            if (venueCodes.has(word)) return item.terms.has(word);
            if (/^20\d{2}$/.test(word)) return item.year === word;
            if (word === "workshop" || (track && word === "w")) return item.workshop;
            if (track && words.includes("main") && ["main", "track", "conference"].includes(word)) return !item.workshop;
            return item.text.includes(word) || item.terms.has(word);
          }));
        results.sort((a, b) => Number(b.name === query) - Number(a.name === query) ||
          (venue ? Number(a.workshop) - Number(b.workshop) : 0));
        const clip = demoReference(linked);
        matches.replaceChildren(...results.map(item => {
          const button = document.createElement("button");
          button.type = "button";
          const source = document.createElement("span");
          source.textContent = item.info;
          button.append(source, " ", clip ? clip.label + " · " + item.label : item.label);
          if (item !== results[0]) button.tabIndex = -1;
          button.addEventListener("click", () => {
            choosePaper(item.key, clip);
            includePaper.focus();
          });
          return button;
        }));
        matches.scrollTop = 0;
        status.textContent = results.length ? results.length + (results.length === 1 ? " paper" : " papers") : "No matching papers";
        // Keep a unique match in sight without pushing the active search under the header.
        if (results.length === 1 && document.activeElement === search) {
          const bottom = matches.getBoundingClientRect().bottom + 8;
          const space = search.getBoundingClientRect().top - document.querySelector(".site-header").getBoundingClientRect().bottom - 8;
          const offset = Math.min(space, bottom - document.documentElement.clientHeight);
          if (offset > 0) window.scrollBy({top: offset, behavior: "instant"});
        }
      }

      // A visitor may paste a link before the deferred archive helpers arrive.
      document.addEventListener("DOMContentLoaded", () => {
        if (picker.hidden || !search.value || document.activeElement !== search) return;
        requestAnimationFrame(() => {
          // The initial #message navigation can move focus off the active search.
          if (picker.hidden) return;
          if (document.activeElement === message) search.focus({preventScroll: true});
          filterPapers();
        });
      }, {once: true});

      // Keep a single result in the tab order, even with the whole archive open.
      matches.addEventListener("focusin", event => {
        const current = matches.querySelector("button:not([tabindex])");
        if (current) current.tabIndex = -1;
        event.target.removeAttribute("tabindex");
      });
      toggle.addEventListener("click", () => {
        setPickerOpen(picker.hidden);
        if (!picker.hidden) {
          filterPapers();
          search.focus();
        }
      });
      search.addEventListener("input", event => {
        event.stopPropagation(); // Searching doesn't change the draft or its copy status.
        filterPapers();
      });
      picker.addEventListener("keydown", event => {
        if (event.isComposing) return;
        const first = matches.firstElementChild;
        if (event.key === "Escape") {
          event.preventDefault();
          setPickerOpen(false);
          toggle.focus();
        } else if (event.target === search && event.key === "Enter") {
          event.preventDefault();
          if (matches.childElementCount === 1) first.click();
          else first?.focus();
        } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          const down = event.key === "ArrowDown";
          if (event.target === search) (down ? first : matches.lastElementChild)?.focus();
          else (down ? event.target.nextElementSibling : event.target.previousElementSibling)?.focus();
        }
      });
    }

    if (new URLSearchParams(location.search).has("demo")) {
      document.addEventListener("DOMContentLoaded", restorePaper, {once: true});
    } else restorePaper();
    window.addEventListener("popstate", restorePaper);
  }

  const preview = collaborationForm.querySelector(".draft-preview");
  const parts = collaborationForm.querySelectorAll(".draft-preview [data-part]");
  const warning = collaborationForm.querySelector(".long-draft");
  if (preview) {
    const refresh = () => {
      const current = draft();
      // Mail clients have different limits. Warn early, but never shorten a draft.
      if (warning) {
        const long = emailLink(current).length > 1800;
        if (long === warning.hidden) {
          warning.hidden = !long;
          warning.querySelector("span").textContent = long ? "Some email apps may cut off long messages." : "";
        }
      }
      for (const part of parts) {
        const value = preview.open ? current[part.dataset.part] : "";
        part.querySelector("dd").textContent = value;
        part.hidden = !value;
      }
    };
    preview.addEventListener("toggle", refresh);
    collaborationForm.addEventListener("input", refresh);
    window.addEventListener("pageshow", refresh);
  }

  const copy = collaborationForm.querySelector("#copy-draft");
  const status = collaborationForm.querySelector("#draft-status");
  const manual = collaborationForm.querySelector("#manual-draft");
  let revision = 0;
  function resetCopy() {
    revision++;
    status.textContent = "";
    for (const part of parts) part.querySelector('[role="status"]').textContent = "";
    manual.hidden = true;
    manual.value = "";
  }

  if (copy && status && manual) {
    collaborationForm.addEventListener("input", resetCopy);
    async function copyDraft(key = "text", part) {
      resetCopy();
      const version = revision;
      const text = draft()[key];
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        if (version !== revision) return;
        if (part) {
          part.querySelector('[role="status"]').textContent = "Copied";
        } else {
          status.textContent = key === "body" ? "Body copied. Not sent." : "Draft copied. Not sent.";
          status.scrollIntoView({block: "nearest", behavior: "instant"});
        }
      } catch {
        if (version !== revision) return;
        status.textContent = key !== "text" ? "Copy blocked. Text selected." : "Copy blocked. Draft selected.";
        if (!part && preview) preview.open = false;
        manual.value = text;
        manual.hidden = false;
        manual.focus({preventScroll: true});
        manual.select();
        manual.scrollIntoView({block: "nearest", behavior: "instant"});
      }
    }
    copy.addEventListener("click", () => copyDraft());
    warning?.querySelector("button").addEventListener("click", () => copyDraft("body"));
    for (const part of parts) {
      part.querySelector("button").addEventListener("click", () => copyDraft(part.dataset.part, part));
    }
  }

  // Attach the handler before a native GET could expose the inquiry in the URL.
  const restoreFocus = document.activeElement === inquiryEmail;
  inquiryEmail.replaceWith(inquiryTemplate.content);
  inquiryTemplate.remove();
  document.querySelector("#draft-link").hidden = false;
  if (restoreFocus) recipientLink.focus();
}
