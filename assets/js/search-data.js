// get the ninja-keys element
const ninja = document.querySelector('ninja-keys');

// the search only covers publications and blog posts
ninja.data = [{
  id: "paper-wang2026egotrack",
  title: "EgoTrack: Learning Humanoid Loco-Manipulation from Human Egocentric Demonstrations",
  description: "Bin Wang, Zenghao Tang, Pingrui Zhang, ZiRui Wang, Zhangrui Chen, Furui Xu, Liangjun Xing, Yufei Xue, Xinyi Chen, Kaixu Chen, Xiaoxu Xu, Jingbo Wang, Kailin Li, Weinan Zhang    ",
  section: "Publications",
  handler: () => {
    window.location.href = "/#wang2026egotrack";
  },
},

{
  id: "paper-wang2027spavla",
  title: "SpaVLA: From Explicit 3D Spatial Understanding to Robotic Manipulation",
  description: "Bin Wang, Xinyi Chen, Mengchen Ma, Pingrui Zhang, Weipeng Zhong, Xiaoxu Xu, Jingli Lin, Shuai Yang, Jiafei Cao, Jingbo Wang, Kailin Li, Weinan Zhang International Conference on Learning Representations (ICLR) International Conference on Learning Representations (ICLR)  2027",
  section: "Publications",
  handler: () => {
    window.location.href = "/#wang2027spavla";
  },
},

{
  id: "paper-ye2026spatially",
  title: "Spatially Guided Training for Vision-Language-Action Model",
  description: "Jinhui Ye, Fangjing Wang, Ning Gao, Junqiu Yu, Yangkun Zhu, Bin Wang, Jinyu Zhang, Weiyang Jin, Yanwei Fu, Feng Zheng, Yilun Chen, Jiangmiao Pang International Conference on Learning Representations (ICLR) International Conference on Learning Representations (ICLR)  2026",
  section: "Publications",
  handler: () => {
    window.location.href = "/#ye2026spatially";
  },
},

{
  id: "paper-liang2026mmact",
  title: "MM-ACT: Learn from Multimodal Parallel Generation to Act",
  description: "Haotian Liang, Xinyi Chen, Bin Wang, Mingkang Chen, Yitian Liu, Yuhao Zhang, Zanxin Chen, Tianshuo Yang, Yilun Chen, Jiangmiao Pang, Dong Liu, Xiaokang Yang, Yao Mu, Wenqi Shao, Ping Luo IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR) IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR)  2026",
  section: "Publications",
  handler: () => {
    window.location.href = "/#liang2026mmact";
  },
},

{
  id: "paper-chen2025internvlam1",
  title: "InternVLA-M1: A Spatially Guided Vision-Language-Action Framework for Generalist Robot Policy",
  description: "Xinyi Chen, Yilun Chen, Yanwei Fu, Ning Gao, Jiaya Jia, Weiyang Jin, Hao Li, Yao Mu, Jiangmiao Pang, Yu Qiao, Yang Tian, Bin Wang, Bolun Wang, Fangjing Wang, Hanqing Wang, Tai Wang, Ziqin Wang, Xueyuan Wei, Chao Wu, Shuai Yang, Jinhui Ye, Junqiu Yu, Jia Zeng, Jingjing Zhang, Jinyu Zhang, Shi Zhang, Feng Zheng, Bowen Zhou, Yangkun Zhu Technical Report, arXiv:2510.13778  Technical Report, arXiv:2510.13778 2025",
  section: "Publications",
  handler: () => {
    window.location.href = "/#chen2025internvlam1";
  },
},

{
  id: "paper-yang2026instructvla",
  title: "InstructVLA: Vision-Language-Action Instruction Tuning from Understanding to Manipulation",
  description: "Shuai Yang, Hao Li, Bin Wang, Yilun Chen, Yang Tian, Tai Wang, Hanqing Wang, Feng Zhao, Yiyi Liao, Jiangmiao Pang International Conference on Learning Representations (ICLR) International Conference on Learning Representations (ICLR)  2026",
  section: "Publications",
  handler: () => {
    window.location.href = "/#yang2026instructvla";
  },
},
{id: "post-measure-twice-grasp-once",
      
        title: "Measure Twice, Grasp Once",
      
      description: "VLAs need to understand 3D space explicitly, and to act on that understanding. SpaVLA&#39;s VLM measures the 3D scene and states what to manipulate before the action expert acts. With the demo video, ManiSpatial-565K, SimplerEnv-Spatial and real-robot results. research",
      section: "Blog",
      handler: () => {
        
          window.location.href = "/blog/2026/spavla/";
        
      },
    },];
