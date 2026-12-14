// مواضيع دكتوراه أجنبية لدول أُضيفت في ديسمبر 2026 — بيانات ثابتة تُزرع
// في قاعدة البيانات عند أول زيارة (انظر ensure-static-world-topics.ts).
// كل موضوع من مصدر رسمي منشور مذكور في حقل source؛ حيث لا توجد مسابقة
// دكتوراه كتابية في الدولة، استُعمل أقرب معادل حقيقي موسوم صراحة في العنوان.
export type StaticWorldTopic = {
  slug: string;
  legacyId: number;
  title: string;
  examType: "general" | "specialty";
  year: number;
  examNumber: number;
  durationMinutes: number | null;
  coefficient: number | null;
  source: string;
  university: { name: string; nameAr: string; slug: string };
  specialty: { name: string; nameAr: string; slug: string };
  problems: Array<{
    problemNumber: number;
    title: string;
    difficulty: "easy" | "medium" | "hard";
    tags: string[];
    statement: string;
    solution: string | null;
    remark: string | null;
    hasSolution: boolean;
  }>;
};

export const STATIC_WORLD_TOPICS: StaticWorldTopic[] = [
 {
  "slug": "be-ku-leuven-2026-general-01",
  "legacyId": -900001,
  "title": "KU Leuven Exam Algebraic Topology, 16 January 2026 (Questions 2–3; part of the paper)",
  "examType": "general",
  "year": 2026,
  "examNumber": 1,
  "durationMinutes": null,
  "coefficient": null,
  "source": "KU Leuven Algebraic Topology exam, 16 January 2026, archived by Wina (KU Leuven mathematics student association) exam wiki. Subset: Questions 2-3 (Question 1 refers to highlighted lecture-note extracts and is not transcribed). https://wiki.wina.be/images/Algebraic_topology_examen_2026.pdf",
  "university": {
   "name": "BE - KU Leuven",
   "nameAr": "جامعة لوفان الكاثوليكية",
   "slug": "be-ku-leuven"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 2,
    "title": "Covering maps: torus, projective plane, Klein bottle",
    "difficulty": "hard",
    "tags": [
     "algebraic topology",
     "covering spaces",
     "fundamental group"
    ],
    "statement": "Question 2.a. Does there exist a covering map $T^2\\to\\mathbb{R}P^2$? What about $\\mathbb{R}P^2\\to T^2$?\n\nQuestion 2.b. Consider the Klein bottle $K=(\\mathbb{R}\\times\\mathbb{R})/\\{(x,y)\\sim(x+1,y)\\text{ and }(x,y)\\sim(-x,y+1)\\}$. Show that the quotient map $p:\\mathbb{R}\\times\\mathbb{R}\\to K$ is the universal covering map. Deduce that $\\pi_1(K,x_0)\\cong\\langle a,b\\mid ab=ba^{-1}\\rangle$, i.e. that any element in the fundamental group can be written as $a^kb^l$ where $(a^kb^l)\\cdot(a^{k'}b^{l'})=a^{k+(-1)^lk'}b^{l+l'}$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 3,
    "title": "Transfer map and homology of $\\mathbb{R}P^n$",
    "difficulty": "hard",
    "tags": [
     "algebraic topology",
     "homology",
     "Mayer-Vietoris"
    ],
    "statement": "Question 3.a. Let $p:E\\to B$ be a covering map such that $|p^{-1}(b)|=k$. Show that there exists a map $p^!:H_n(B)\\to H_n(E)$ such that $p_*\\circ p^!(x)=kx$.\n\nQuestion 3.b. Use the Mayer–Vietoris sequence to show that $H_k(\\mathbb{R}P^n)=0$ for $k>n$ and that there exists an injection $H_n(\\mathbb{R}P^n)\\hookrightarrow\\mathbb{Z}$ for every $n\\in\\mathbb{Z}_{\\ge1}$, meaning that $H_n(\\mathbb{R}P^n)$ is either $0$ or $\\mathbb{Z}$. Then, show that $H_n(\\mathbb{R}P^n)=\\mathbb{Z}$ if $n$ is odd and $0$ if $n$ is even.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "be-ku-leuven-2023-general-01",
  "legacyId": -900002,
  "title": "KU Leuven Functional Analysis, Final exam 3 February 2023 (Problems 1, 2 and 4; part of the paper)",
  "examType": "general",
  "year": 2023,
  "examNumber": 1,
  "durationMinutes": null,
  "coefficient": null,
  "source": "KU Leuven Functional Analysis final exam (Fall 2022 course), 3 February 2023, archived by Wina (KU Leuven mathematics student association) exam wiki. Subset: Problems 1, 2, 4. https://wiki.wina.be/images/FuncAnal_exam_2023-02-03.pdf",
  "university": {
   "name": "BE - KU Leuven",
   "nameAr": "جامعة لوفان الكاثوليكية",
   "slug": "be-ku-leuven"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 1,
    "title": "Multiplication operator on $L_2([0,1])$",
    "difficulty": "hard",
    "tags": [
     "functional analysis",
     "spectrum",
     "operators"
    ],
    "statement": "Problem 1. We denote by $H$ the Hilbert space $L_2([0,1],\\lambda)$, where $\\lambda$ is the Lebesgue measure on $[0,1]$. Define $T:H\\to H$ by $(Tf)(x)=xf(x)+f(x)$.\n(a) Show that $T$ is a bounded linear operator.\n(b) Show that $T$ does not have eigenvalues.\n(c) Compute the spectrum $\\sigma(T)$ of $T$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 2,
    "title": "Equivalent norms, weak continuity, bounded sets",
    "difficulty": "hard",
    "tags": [
     "functional analysis",
     "Banach spaces",
     "weak topology"
    ],
    "statement": "Problem 2. (a) Let $X$ be a vector space. We endow $X$ with two norms $\\|\\cdot\\|_1$ and $\\|\\cdot\\|_2$ such that $(X,\\|\\cdot\\|_1)$ and $(X,\\|\\cdot\\|_2)$ are Banach spaces. Assume that there is $c>0$ for which $\\|x\\|_2\\le c\\|x\\|_1$, for any $x\\in X$. Prove that there is $d>0$ such that $\\|x\\|_1\\le d\\|x\\|_2$, for any $x\\in X$.\n(b) Let $X$ and $Y$ be Banach spaces. Suppose that a linear map $T:X\\to Y$ is continuous when $X$ and $Y$ are equipped with their weak topologies. Show that $T$ is a bounded linear operator.\n(c) Let $X$ be a Banach space and $A\\subset X$. Prove that $A$ is bounded if and only if for all $\\omega\\in X^*$ we have that $\\sup_{x\\in A}|\\omega(x)|<\\infty$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 4,
    "title": "Extreme points of unit balls",
    "difficulty": "hard",
    "tags": [
     "functional analysis",
     "convexity",
     "Hilbert spaces"
    ],
    "statement": "Problem 4. (a) Show that the extreme points of the closed unit ball of a Hilbert space $H$ equals to $\\{x\\in H\\mid\\|x\\|=1\\}$.\n(b) Find the extreme points of the closed unit ball of $\\ell^1(\\mathbb{N})$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "ch-epfl-2025-general-01",
  "legacyId": -900003,
  "title": "EPFL Differential Geometry II – Smooth Manifolds, Exam 16/01/2025 (Exercises 1, 2 and 6 of 6; part of the paper)",
  "examType": "general",
  "year": 2025,
  "examNumber": 1,
  "durationMinutes": 180,
  "coefficient": null,
  "source": "EPFL (École polytechnique fédérale de Lausanne) exam paper, Differential Geometry II - Smooth Manifolds, Winter Term 2024/2025, 16/01/2025, 180 minutes, published on EPFL Moodle. Subset: Exercises 1, 2, 6. https://moodle.epfl.ch/pluginfile.php/3556673/mod_resource/content/0/Exam%20%282024%29.pdf",
  "university": {
   "name": "CH - EPFL (École polytechnique fédérale de Lausanne)",
   "nameAr": "المدرسة الفيدرالية متعددة التقنيات بلوزان",
   "slug": "ch-epfl"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 1,
    "title": "Tangent and cotangent bundles",
    "difficulty": "hard",
    "tags": [
     "differential geometry",
     "manifolds",
     "vector bundles"
    ],
    "statement": "Exercise 1 ($2+3+2+3+2+6$ points): Let $M$ be a smooth $n$-manifold (without boundary). Let $p\\in M$ and let $U,\\varphi=(x_i)$ be a smooth coordinate chart for $M$ such that $p\\in U$.\n(a) Define the tangent space $T_pM$ to $M$ at $p$ and write down a basis for $T_pM$.\n(b) Given $v\\in T_pM$ and $f,g\\in C^\\infty(M)$, prove the following assertions: (i) If $f$ is constant, then $vf=0$. (ii) If $f(p)=g(p)=0$, then $v(fg)=0$.\n(c) Define the cotangent space $T_p^*M$ to $M$ at $p$ and write down a basis for $T_p^*M$.\n(d) Define the notion of a smooth vector bundle of rank $k$ over $M$. When is it said to be (smoothly) trivial?\n(e) Write down a smooth local trivialization over $U$ for both the tangent bundle $TM$ and the cotangent bundle $T^*M$ of $M$.\n(f) Show that $TM$ is a (smoothly) trivial vector bundle if and only if $T^*M$ is a (smoothly) trivial vector bundle.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 2,
    "title": "Embedded submanifolds and level sets",
    "difficulty": "hard",
    "tags": [
     "differential geometry",
     "submanifolds",
     "regular values"
    ],
    "statement": "Exercise 2 ($2+3+11$ points): (a) Given a smooth manifold $M$ (without boundary), define the notion of an embedded submanifold $S$ of $M$. When is $S$ said to be properly embedded in $M$?\n(b) Formulate the regular level set theorem (in the setting of smooth manifolds without boundary) and explain what a regular point and a regular value of a smooth map are.\n(c) Consider the smooth function $f:\\mathbb{R}^2\\to\\mathbb{R}$, $(x,y)\\mapsto x^3+y^3+1$.\n(i) Determine the regular values of $f$.\n(ii) For which $c\\in\\mathbb{R}$ is the level set $f^{-1}(c)$ a properly embedded submanifold of $\\mathbb{R}^2$? Justify your answer.\n(iii) For each $c\\in\\mathbb{R}$ such that the corresponding level set $S=f^{-1}(c)$ is a properly embedded submanifold of $\\mathbb{R}^2$, determine the tangent space $T_pS\\cong d\\iota_p(T_pS)\\subset T_p\\mathbb{R}^2\\cong\\mathbb{R}^2$, where $p\\in S$ and $\\iota:S\\hookrightarrow\\mathbb{R}^2$ is the inclusion map.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 6,
    "title": "Integration, Stokes and Green's theorem",
    "difficulty": "hard",
    "tags": [
     "differential geometry",
     "Stokes theorem",
     "integration"
    ],
    "statement": "Exercise 6 ($3+1+2+4+6+6$ points): (a) Define the integral $\\int_M\\omega$ of an $n$-form $\\omega$ on a smooth $n$-manifold $M$, where $n\\ge1$. (You do not have to recall the definition of the integral of a (continuous) $n$-form on $\\mathbb{R}^n$ or $\\mathbb{H}^n$, but you should write explicitly the conditions that $M$ and $\\omega$ must satisfy so that the integral $\\int_M\\omega$ makes sense.)\n(b) Formulate Stokes' theorem.\n(c) State and prove Green's theorem.\n(d) Using Green's theorem, compute the area of the disc $D_r:=\\{(x,y)\\in\\mathbb{R}^2\\mid x^2+y^2\\le r^2\\}$, where $r>0$.\n(e) Let $M$ be an oriented, smooth $n$-manifold with or without boundary, where $n\\ge1$. Prove the following assertion: If $\\eta$ is a positively oriented orientation form on $M$, then $\\int_M\\eta>0$.\n(f) Let $M$ be a compact, connected, oriented, smooth $n$-manifold without boundary (i.e. $\\partial M=\\emptyset$), where $n\\ge1$, and let $\\omega\\in\\Omega^{n-1}(M)$. Show that there exists a point $p\\in M$ such that $(d\\omega)_p=0\\in\\Lambda^n(T_p^*M)$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "ch-eth-zurich-2025-general-01",
  "legacyId": -900004,
  "title": "ETH Zurich Probability Theory (401-3601-00L), Exam 6 February 2025 (Exercises 1–3; part of the paper)",
  "examType": "general",
  "year": 2025,
  "examNumber": 1,
  "durationMinutes": null,
  "coefficient": null,
  "source": "ETH Zurich D-MATH official old-exams archive: Probability Theory 401-3601-00L, Vincent Tassion, 6 February 2025. Subset: Exercise 1 (parts 1.1-1.5), Exercises 2 and 3; multiple-choice Exercise 4 not transcribed. https://people.math.ethz.ch/~gruppe3/old-exams/ProbTheory/wi25_exam.pdf",
  "university": {
   "name": "CH - ETH Zurich",
   "nameAr": "المعهد الفيدرالي للتكنولوجيا بزيورخ",
   "slug": "ch-eth-zurich"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 1,
    "title": "Convergence of random variables with Pareto-type densities",
    "difficulty": "hard",
    "tags": [
     "probability",
     "convergence",
     "densities"
    ],
    "statement": "All random variables are defined on a fixed implicit probability space $(\\Omega,\\mathcal{F},P)$. For a real random variable $X$, we write $E(X)$ for its expectation, and $\\varphi_X$ for its characteristic function, defined by $\\forall t\\in\\mathbb{R},\\ \\varphi_X(t)=E(e^{itX})$. $\\mathbb{N}$ denotes the set $\\{0,1,2,\\dots\\}$ of non-negative integers.\n\nExercise 1. Let $(X_n)_{n\\ge1}$ be independent real random variables such that for each $n\\ge1$, $X_n$ has density given by $f_n(x)=\\dfrac{n+1}{x^{n+2}}\\mathbf{1}_{x>1}$.\n1.1 [1 Point] Check that for all $n\\ge1$, $f_n$ defines a density.\n1.2 [2 Points] For $n\\ge1$, compute $E(X_n)$.\n1.3 [2 Points] Let $\\epsilon>0$. Show that for all $n\\ge1$, $P(|X_n-1|>\\epsilon)=\\dfrac{1}{(1+\\epsilon)^{n+1}}$.\n1.4 [2 Points] Does $(X_n)$ converge almost surely? Does $(X_n)$ converge in probability? Justify your answers.\n1.5 [1 Point] Does $(X_n)$ converge in $L^1$? Justify your answer.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 2,
    "title": "Poisson limit via characteristic functions",
    "difficulty": "hard",
    "tags": [
     "probability",
     "characteristic functions",
     "Poisson distribution"
    ],
    "statement": "Exercise 2. Let $(X_{m,n})_{m,n\\ge1}$ be independent random variables such that $\\forall m,n\\ge1,\\ P(X_{m,n}=1)=1-P(X_{m,n}=0)=\\dfrac1n$. For $n\\ge1$, define $S_n=X_{1,n}+\\cdots+X_{n,n}$.\n2.1 [3 Points] Let $n\\ge1$. Let $\\varphi_{S_n}$ be the characteristic function of $S_n$. For $t\\in\\mathbb{R}$, compute $\\varphi_{S_n}(t)$.\n2.2 [2 Points] Let $Z\\sim\\mathrm{Poi}(1)$, that is, $\\forall k\\in\\mathbb{N},\\ P(Z=k)=\\dfrac{e^{-1}}{k!}$. Let $\\varphi_Z$ be the characteristic function of $Z$. For $t\\in\\mathbb{R}$, compute $\\varphi_Z(t)$.\n2.3 [3 Points] Deduce that $S_n\\xrightarrow{(d)}Z$ as $n\\to\\infty$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 3,
    "title": "Simple random walk martingales and stopping times",
    "difficulty": "hard",
    "tags": [
     "probability",
     "martingales",
     "stopping times"
    ],
    "statement": "Exercise 3. Let $(Z_n)_{n\\ge1}$ be iid random variables such that $P(Z_1=1)=P(Z_1=-1)=\\dfrac12$. Let $\\mathcal{F}_0=\\{\\emptyset,\\Omega\\}$ and $\\mathcal{F}_n=\\sigma(Z_1,\\dots,Z_n)$ for $n\\ge1$. Let $X_0=0$ and $X_n=Z_1+\\cdots+Z_n$ for $n\\ge1$.\n3.1 [2 Points] Show that $(X_n)_{n\\ge0}$ is an $(\\mathcal{F}_n)$-martingale.\n3.2 [2 Points] Show that $(X_n^2-n)_{n\\ge0}$ is an $(\\mathcal{F}_n)$-martingale.\nLet $T:\\Omega\\to\\mathbb{N}\\cup\\{+\\infty\\}$ be a stopping time.\n3.3 [2 Points] Show that $\\forall n\\ge0,\\ E\\left[X_{n\\wedge T}^2\\right]\\le E(T)$.\n3.4 [2 Points] Deduce that $\\forall n\\ge0,\\ E\\left[\\sup_{k\\ge0}X_{k\\wedge T}^2\\right]\\le4E(T)$.\n3.5 [2 Points] Assume that $E(T)<\\infty$. Prove that $E(X_T)=0$.\n3.6 [2 Points] Let $S=\\min\\{n\\ge1:X_n=-1\\}$ (by convention, $\\min\\emptyset=+\\infty$). Show that $E(S)=+\\infty$.\n3.7 [2 Points] Let $S'=\\min\\{n\\ge1:X_n=0\\}$. What is $E(S')$?",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "cn-ucas-2025-general-01",
  "legacyId": -900005,
  "title": "Master's/graduate entrance equivalent (研究生考试, NOT PhD entrance) — Higher Algebra 高等代数, University of Chinese Academy of Sciences 2025",
  "examType": "general",
  "year": 2025,
  "examNumber": 1,
  "durationMinutes": null,
  "coefficient": null,
  "source": "Unofficial transcription on Zhihu of the 2025 University of Chinese Academy of Sciences mathematics graduate-entrance (研究生考试) Higher Algebra paper, problems section; partial transcription (problems 1-5 and 8 of 8), Chinese original with English translation labelled as translation. https://zhuanlan.zhihu.com/p/1941935285937079452",
  "university": {
   "name": "CN - University of Chinese Academy of Sciences (中国科学院大学)",
   "nameAr": "جامعة الأكاديمية الصينية للعلوم",
   "slug": "cn-university-of-chinese-academy-of-sciences"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 1,
    "title": "Lagrange basis polynomials",
    "difficulty": "medium",
    "tags": [
     "polynomials",
     "linear independence"
    ],
    "statement": "设 $F(x)=\\prod_{i=1}^n(x-a_i)$，其中 $a_1,a_2,\\cdots,a_n$ 是两两不同的实数.\n\n（1）记 $l_i(x)=\\dfrac{F(x)}{(x-a_i)F'(a_i)}$，证明：$l_1(x),l_2(x),\\cdots,l_n(x)$ 线性无关；\n\n（2）证明：$\\sum_{i=1}^n l_i(x)=1$；\n\n（3）任取次数小于 $n$ 的多项式 $f(x)$，将 $f(x)$ 用 $l_1(x),l_2(x),\\cdots,l_n(x)$ 进行线性表示.\n\n*[English translation] Let $F(x)=\\prod_{i=1}^n(x-a_i)$, where $a_1,\\dots,a_n$ are pairwise distinct real numbers. (1) Put $l_i(x)=F(x)/((x-a_i)F'(a_i))$; prove that $l_1(x),\\dots,l_n(x)$ are linearly independent. (2) Prove $\\sum_{i=1}^n l_i(x)=1$. (3) For any polynomial $f(x)$ of degree less than $n$, express $f(x)$ as a linear combination of $l_1(x),\\dots,l_n(x)$.*",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 2,
    "title": "Positive definite matrix and its adjugate",
    "difficulty": "medium",
    "tags": [
     "matrices",
     "positive definite"
    ],
    "statement": "设 $n$ 阶矩阵 $A$ 为实对称正定矩阵（$n>2$），证明：$A=I$ 当且仅当 $A^*=A$.\n\n*[English translation] Let $A$ be a real symmetric positive definite matrix of order $n$ ($n>2$). Prove that $A=I$ if and only if $A^*=A$ (where $A^*$ is the adjugate matrix).*",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 3,
    "title": "Eigenvalues and inverse of 2I-A",
    "difficulty": "medium",
    "tags": [
     "eigenvalues",
     "inverse matrix"
    ],
    "statement": "设 $n+1$ 阶矩阵 $A$ 有特征值 $0$ 和 $n$ 个不同的单位根 $\\omega_1,\\omega_2,\\cdots,\\omega_n$（$(\\omega_i)^n=1$），证明：$2I-A$ 可逆，并求其逆矩阵.\n\n*[English translation] Let $A$ be a matrix of order $n+1$ having eigenvalues $0$ and $n$ distinct roots of unity $\\omega_1,\\dots,\\omega_n$ ($(\\omega_i)^n=1$). Prove that $2I-A$ is invertible and find its inverse.*",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 4,
    "title": "Inertia indices of a block matrix",
    "difficulty": "medium",
    "tags": [
     "quadratic forms",
     "inertia"
    ],
    "statement": "设 $B\\in M^{n\\times n}(\\mathbb R)$ 为正定矩阵，$C\\in M^{n\\times m}(\\mathbb R)$ 为列满秩矩阵，记 $A=\\begin{pmatrix}B&C\\\\C'&O\\end{pmatrix}$. 求 $A$ 的正负惯性指数.\n\n*[English translation] Let $B\\in M^{n\\times n}(\\mathbb R)$ be positive definite and $C\\in M^{n\\times m}(\\mathbb R)$ have full column rank. Put $A=\\begin{pmatrix}B&C\\\\C'&O\\end{pmatrix}$. Find the positive and negative inertia indices of $A$.*",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 5,
    "title": "Krylov vectors from eigenvectors",
    "difficulty": "medium",
    "tags": [
     "eigenvalues",
     "linear independence"
    ],
    "statement": "数域 $\\mathbb F$ 上的 $n$ 阶矩阵 $A$ 有 $n$ 个不同的特征值 $\\lambda_1,\\lambda_2,\\cdots,\\lambda_n$，$\\alpha_1,\\alpha_2,\\cdots,\\alpha_n$ 为对应的特征向量，记 $\\beta=\\alpha_1+\\alpha_2+\\cdots+\\alpha_n$.\n\n（1）证明：$\\beta,A\\beta,\\cdots,A^{n-1}\\beta$ 线性无关；\n\n（2）若 $A^n\\beta=A\\beta$，求 $A-I_n$ 的秩.\n\n*[English translation] A matrix $A$ of order $n$ over a field $\\mathbb F$ has $n$ distinct eigenvalues $\\lambda_1,\\dots,\\lambda_n$ with corresponding eigenvectors $\\alpha_1,\\dots,\\alpha_n$; put $\\beta=\\alpha_1+\\cdots+\\alpha_n$. (1) Prove $\\beta,A\\beta,\\dots,A^{n-1}\\beta$ are linearly independent. (2) If $A^n\\beta=A\\beta$, find the rank of $A-I_n$.*",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 8,
    "title": "Algebra homomorphism between matrix algebras",
    "difficulty": "hard",
    "tags": [
     "matrix algebras",
     "homomorphism"
    ],
    "statement": "设 $\\varphi: M^{n\\times n}(\\mathbb F)\\rightarrow M^{m\\times m}(\\mathbb F)$ 为线性映射，且满足 $\\varphi(I_n)=I_m$，对任意的 $A,B\\in M^{n\\times n}(\\mathbb F)$，有 $\\varphi(AB)=\\varphi(A)\\varphi(B)$. 证明：\n\n（1）$\\varphi$ 为单射；\n\n（2）$n\\mid m$.\n\n*[English translation] Let $\\varphi:M^{n\\times n}(\\mathbb F)\\to M^{m\\times m}(\\mathbb F)$ be a linear map with $\\varphi(I_n)=I_m$ and $\\varphi(AB)=\\varphi(A)\\varphi(B)$ for all $A,B$. Prove: (1) $\\varphi$ is injective; (2) $n\\mid m$.*",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "cz-ctu-fjfi-example-general-01",
  "legacyId": -900006,
  "title": "CTU FNSPE — Entrance examination in mathematics, example: Mathematical Engineering (master-entrance equivalent, partial)",
  "examType": "general",
  "year": 2026,
  "examNumber": 1,
  "durationMinutes": null,
  "coefficient": null,
  "source": "Official example entrance-examination paper in mathematics, Department of Mathematics, Faculty of Nuclear Sciences and Physical Engineering, Czech Technical University in Prague (undated; labelled here as a master-entrance equivalent because Czech doctoral admission is an oral examination/interview and no written doctoral papers were found). Partial transcription. https://edu.fjfi.cvut.cz/edu/Prijimaci_rizeni/Prijimaci_zkousky_vzor_MatematikaEN.pdf (Undated official document, retrieved December 2026; year shown is retrieval year.)",
  "university": {
   "name": "CZ - Czech Technical University in Prague (FJFI)",
   "nameAr": "الجامعة التقنية التشيكية في براغ",
   "slug": "cz-ctu-prague"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 1,
    "title": "Differential equation",
    "difficulty": "medium",
    "tags": [
     "ordinary differential equations"
    ],
    "statement": "Solve the following differential equation $y''-2y'+10y=27xe^{x}$ together with conditions $y(0)=-2$ and $y'(0)=1$. (6 points)",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 2,
    "title": "Wronskian",
    "difficulty": "medium",
    "tags": [
     "differential equations",
     "linear dependence"
    ],
    "statement": "Calculate Wronskian (Wronski Determinant) for functions $e^{-2x}$, $xe^{-2x}$, $x^2e^{-2x}$. Are these functions linearly dependent or not? Explain. (2 points)",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 3,
    "title": "Taylor series",
    "difficulty": "medium",
    "tags": [
     "Taylor series",
     "series"
    ],
    "statement": "Create a Taylor's series of the function $g(x)=e^{3x}$ centered to the point $x=0$. For which $x$ the Taylor's series is convergent? Use the result to determine the sum of the following series: $\\sum_{k=0}^{\\infty}(-1)^k\\dfrac{x^{2k+1}}{4^k k!}$. (5 points)",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 5,
    "title": "Eigenvalues of a matrix",
    "difficulty": "medium",
    "tags": [
     "linear algebra",
     "eigenvalues"
    ],
    "statement": "Find sum and product of all eigenvalues of the matrix $H=\\begin{pmatrix}5&-2&0\\\\-2&1&0\\\\0&0&4\\end{pmatrix}$. (2 points)",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 7,
    "title": "Continuity of the norm",
    "difficulty": "medium",
    "tags": [
     "functional analysis",
     "normed spaces"
    ],
    "statement": "Let $X$ be a linear normed space and $f:X\\to\\mathbb{R}$ a mapping given by $f(x)=\\|x\\|$, $x\\in X$. Prove its continuity. (4 points)",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 8,
    "title": "Differential equation with initial condition",
    "difficulty": "medium",
    "tags": [
     "ordinary differential equations"
    ],
    "statement": "Solve the differential equation $2xy-2x+(x^2+3)y'=0$ with the initial condition $y(1)=2$. (6 points)",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "cz-ctu-fjfi-example-general-02",
  "legacyId": -900007,
  "title": "CTU FNSPE — Entrance examination in mathematics, example: Applied Algebra and Analysis (master-entrance equivalent, partial)",
  "examType": "general",
  "year": 2026,
  "examNumber": 2,
  "durationMinutes": null,
  "coefficient": null,
  "source": "Official example entrance-examination paper in mathematics (Applied Algebra and Analysis variant; shares the common core with the Mathematical Engineering variant), Department of Mathematics, FNSPE, Czech Technical University in Prague (undated; master-entrance equivalent, see country note). Partial transcription. https://edu.fjfi.cvut.cz/edu/Prijimaci_rizeni/Prijimaci_zkousky_vzor_MatematikaEN.pdf (Undated official document, retrieved December 2026; year shown is retrieval year.)",
  "university": {
   "name": "CZ - Czech Technical University in Prague (FJFI)",
   "nameAr": "الجامعة التقنية التشيكية في براغ",
   "slug": "cz-ctu-prague"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 1,
    "title": "Differential equation",
    "difficulty": "medium",
    "tags": [
     "ordinary differential equations"
    ],
    "statement": "Solve the following differential equation $y''-2y'+10y=27xe^{x}$ together with conditions $y(0)=-2$ and $y'(0)=1$. (6 points)",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 7,
    "title": "Fourier transformation",
    "difficulty": "medium",
    "tags": [
     "Fourier transform"
    ],
    "statement": "Find Fourier transformation of function $f(x)=\\begin{cases}x-2,&2\\le x\\le 3,\\\\4-x,&3\\le x\\le 4,\\\\0,&x<2\\text{ or }x>4.\\end{cases}$ (5 points)",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 8,
    "title": "Heat equation",
    "difficulty": "medium",
    "tags": [
     "partial differential equations",
     "heat equation"
    ],
    "statement": "Find a solution of heat equation problem: $u_t=u_{xx}$, $0<x<1$, $t>0$, $u(0,t)=u(1,t)=0$, $u(x,0)=x^2-x$. (5 points)",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "es-granada-2016-general-01",
  "legacyId": -900008,
  "title": "Universidad de Granada — Análisis Funcional, Grado en Matemáticas, examen final 09/02/2016 (equivalente: examen de grado, no de doctorado)",
  "examType": "general",
  "year": 2016,
  "examNumber": 1,
  "durationMinutes": null,
  "coefficient": null,
  "source": "Universidad de Granada, Análisis Funcional, Grado en Matemáticas, tercer curso, examen final 09/02/2016, published on official ugr.es professor page. Bachelor-level final exam used as closest published equivalent, labeled as such. https://www.ugr.es/~acanada/docencia/matematicas/analisisfuncional/exfinal9febrero2016%20(1).pdf",
  "university": {
   "name": "ES - Universidad de Granada",
   "nameAr": "جامعة غرناطة",
   "slug": "es-universidad-de-granada"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 1,
    "title": "Bases hilbertianas",
    "difficulty": "medium",
    "tags": [
     "functional analysis",
     "Hilbert spaces"
    ],
    "statement": "1. (2 puntos) Teorema de caracterización de bases hilbertianas en espacios de Hilbert separables de dimensión infinita.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 2,
    "title": "Continuidad de aplicaciones lineales",
    "difficulty": "medium",
    "tags": [
     "functional analysis",
     "normed spaces"
    ],
    "statement": "2. Si $(E,\\|\\cdot\\|)$ y $(F,\\|\\cdot\\|)$ son espacios normados y $L:E\\to F$ es una aplicación lineal, decídase razonadamente, si las siguientes afirmaciones son verdaderas o falsas: (a) (1 punto) Si la dimensión de $E$ es finita, entonces $L$ es continua. (b) (1 punto) Si la dimensión de $F$ es finita, entonces $L$ es continua.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 3,
    "title": "Sucesiones en $\\ell^\\infty$, $\\ell^1$, $\\ell^2$ y $c_0$",
    "difficulty": "medium",
    "tags": [
     "functional analysis",
     "sequence spaces"
    ],
    "statement": "3. (a) (1 punto) Poner un ejemplo de una sucesión que converja a cero en $\\ell^\\infty$ pero no en $\\ell^1$ ni en $\\ell^2$.\n(b) (1 punto) Poner un ejemplo de una sucesión que converja a cero en $\\ell^2$ pero no en $\\ell^1$.\n(c) (1 punto) Poner un ejemplo de una sucesión que converja a cero en $c_0$ pero no en $\\ell^2$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 4,
    "title": "El espacio $c_{00}$ y el teorema de Riesz–Fréchet",
    "difficulty": "medium",
    "tags": [
     "functional analysis",
     "Hilbert spaces",
     "Riesz representation"
    ],
    "statement": "4. Considérese el espacio $H=(c_{00},\\langle,\\rangle)$, con el producto escalar $\\langle\\{x_n\\},\\{y_n\\}\\rangle=\\sum_{n=1}^{\\infty}x_ny_n$, $\\forall\\{x_n\\},\\{y_n\\}\\in H$.\n(a) (1 punto) Demuéstrese que el operador lineal $L:H\\to\\mathbb{R}$, definido como $L(\\{x_n\\})=\\sum_{n=1}^{\\infty}\\dfrac{x_n}{n}$ es continuo.\n(b) (1 punto) Demuéstrese que no existe $z\\in H$ tal que $L(\\{x_n\\})=\\langle z,\\{x_n\\}\\rangle$, $\\forall\\{x_n\\}\\in H$.\n(c) (0.5 puntos) Enúnciese el Teorema de Riesz–Fréchet sobre el dual de espacios de Hilbert $H$.\n(d) (0.5 puntos) ¿Qué conclusión obtienes a raíz de los tres apartados anteriores?",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "es-granada-2022-general-01",
  "legacyId": -900009,
  "title": "Universidad de Granada — Variable Compleja I, Grado en Matemáticas, examen extraordinario 14/02/2022 (equivalente: examen de grado, no de doctorado)",
  "examType": "general",
  "year": 2022,
  "examNumber": 1,
  "durationMinutes": null,
  "coefficient": null,
  "source": "Universidad de Granada, Variable Compleja I, 3º Grado en Matemáticas y Doble Grado en Física y Matemáticas, Granada, 14 de febrero de 2022, published on official ugr.es professor page. Bachelor-level exam used as closest published equivalent, labeled as such. http://www.ugr.es/~acanada/docencia/matematicas/variable compleja/extraordinaria-14 de Febrero de 2022.pdf",
  "university": {
   "name": "ES - Universidad de Granada",
   "nameAr": "جامعة غرناطة",
   "slug": "es-universidad-de-granada"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 1,
    "title": "Ecuaciones de Cauchy–Riemann",
    "difficulty": "medium",
    "tags": [
     "complex analysis",
     "Cauchy-Riemann"
    ],
    "statement": "1. (2.5 puntos) Enunciar la relación entre la derivabilidad de una función $f:\\Omega\\to\\mathbb{C}$ y la diferenciabilidad de la parte real de $f$ y la parte imaginaria de $f$, donde $\\Omega\\subset\\mathbb{C}$ es un abierto (ecuaciones de Cauchy–Riemann).\n\nSea $f:\\mathbb{C}\\to\\mathbb{C}$ la función definida por\n$$f(x+iy)=\\begin{cases}\\dfrac{xy(x+iy)}{x^2+y^2},&\\text{si }x+iy\\neq0,\\\\0,&\\text{si }x+iy=0.\\end{cases}$$\nDemuestra que se cumplen las ecuaciones de Cauchy–Riemann en $z=0$, pero que, sin embargo, $f$ no es derivable en $z=0$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 2,
    "title": "Serie de Laurent",
    "difficulty": "medium",
    "tags": [
     "complex analysis",
     "Laurent series"
    ],
    "statement": "2. (2.5 puntos) Definir la serie de Laurent de una función holomorfa $f$ en $A(a,R_1,R_2)=\\{z\\in\\mathbb{C}:R_1<|z-a|<R_2\\}$, donde $a\\in\\mathbb{C}$ y $0\\le R_1<R_2\\le+\\infty$.\n\nObtener el desarrollo de Laurent de la función $f(z)=\\dfrac{1}{(z^2-1)^2}$, $\\forall z\\neq\\pm1$ en $A(1,2,+\\infty)=\\{z\\in\\mathbb{C}:2<|z-1|\\}$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 3,
    "title": "Funciones enteras dominadas por $|e^z|$",
    "difficulty": "medium",
    "tags": [
     "complex analysis",
     "entire functions"
    ],
    "statement": "3. (2 puntos)\na) Calcula el conjunto de las funciones enteras $f$ que verifican $|f(z)|\\le|e^z|$, $\\forall z\\in\\mathbb{C}$.\nb) Sea $p$ un polinomio verificando $|p(z)|\\le|e^z|$, $\\forall z\\in\\mathbb{C}$. Demostrar que $p\\equiv0$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 4,
    "title": "Teorema de los residuos",
    "difficulty": "medium",
    "tags": [
     "complex analysis",
     "residues"
    ],
    "statement": "4. (3 puntos) Enunciar el Teorema de los Residuos. Como consecuencia, calcular $\\displaystyle\\int_{-\\infty}^{+\\infty}\\dfrac{t^2+t}{(t^2+1)(t^2+4)}\\,dt$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "fr-agregation-docteurs-2024-general-01",
  "legacyId": -900010,
  "title": "Agrégation externe spéciale docteurs 2024 — Composition de mathématiques (exercices préliminaires I, IV et V; partie du sujet)",
  "examType": "general",
  "year": 2024,
  "examNumber": 1,
  "durationMinutes": 360,
  "coefficient": 4,
  "source": "Official sujet, Agrégation externe spéciale docteurs (concours réservé aux docteurs), session 2024, composition de mathématiques, published by the jury at agreg.org. Subset transcribed: Exercices I, IV, V of the preliminary part. https://agreg.org/data/uploads/sujets/MD/md24.pdf",
  "university": {
   "name": "FR - Agrégation externe spéciale docteurs (concours national, ministère de l'Éducation nationale)",
   "nameAr": "الأغريغاسيون الخارجية الخاصة بحاملي الدكتوراه",
   "slug": "fr-agregation-externe-speciale-docteurs"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 1,
    "title": "Exercice I — Sous-groupes de $GL_m(\\mathbb{C})$ et traces",
    "difficulty": "hard",
    "tags": [
     "linear algebra",
     "diagonalisation",
     "trace"
    ],
    "statement": "Soit $m$ un entier supérieur ou égal à $2$. On note $E$ la $\\mathbb{C}$-algèbre $M_m(\\mathbb{C})$ et $G$ le groupe $GL_m(\\mathbb{C})$.\n\n1. Soit $M$ dans $E$ et $n$ un entier naturel non nul tels que $M^n=I_m$. Démontrer que $M$ est diagonalisable.\n\n2. Soit $M$ dans $E$ tel que, pour tout entier naturel non nul $n$, $\\operatorname{Tr}(M^n)=0$.\n(a) Démontrer que $0$ est valeur propre de $M$. On pourra considérer $\\chi_M$.\n(b) Démontrer qu'il existe un polynôme $P$ vérifiant $P(0)=0$ et tel que, pour toute valeur propre non nulle $\\lambda$ de $M$, on ait $P(\\lambda)=1$.\n(c) Démontrer que $m-\\operatorname{Tr}(P(M))$ est égal à la multiplicité de $0$ dans $\\chi_M$.\n(d) En déduire que $M$ est nilpotent.\n\n3. Soit $H$ un sous-groupe fini de $G$.\n(a) Démontrer qu'il existe un entier naturel non nul $N$ vérifiant : $\\forall g\\in H,\\ g^N=I_m$.\n(b) En déduire que l'ensemble $T$, défini par $T=\\{\\operatorname{Tr}(g)\\ ;\\ g\\in H\\}$, est fini.\n\n4. Soit $H$ un sous-groupe quelconque de $G$. On suppose que tous les éléments de $H$ sont diagonalisables et que l'ensemble $T$, défini par $T=\\{\\operatorname{Tr}(g)\\ ;\\ g\\in H\\}$, est fini.\n(a) Démontrer qu'il existe $r$, entier naturel non nul, et $M_1,\\dots,M_r$ dans $H$ tels que $H$ soit inclus dans le sous-espace vectoriel $F$ de $E$ engendré par $(M_1,\\dots,M_r)$.\n(b) L'inclusion $H\\subset F$ est-elle nécessairement stricte ?\n(c) Soit $g$ et $h$ dans $H$. On pose $x=h^{-1}g-I_m$. Démontrer que $x$ est diagonalisable et que, pour tout entier naturel $n$, $x^n\\in F$.\n(d) Soit $g$ et $h$ dans $H$ vérifiant, pour tout entier $i$ compris entre $1$ et $r$, $\\operatorname{Tr}(M_ig)=\\operatorname{Tr}(M_ih)$. On pose $x=h^{-1}g-I_m$. Démontrer que $x$ est nilpotent et en déduire $g=h$.\n(e) Conclure que $H$ est fini.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 4,
    "title": "Exercice IV — Racines de $P'$ et enveloppe convexe (Gauss–Lucas)",
    "difficulty": "hard",
    "tags": [
     "polynomials",
     "convexity",
     "complex analysis"
    ],
    "statement": "Soit $n$ un entier naturel supérieur ou égal à $2$ et $P$ un polynôme à coefficients complexes de degré $n$. On note $z_1,\\dots,z_k$ les racines complexes distinctes de $P$ et $\\alpha_1,\\dots,\\alpha_k$ leurs multiplicités respectives.\n\n1. Soit $\\zeta$ une racine de $P'$ qui n'est pas racine de $P$.\n(a) Écrire la décomposition en éléments simples sur $\\mathbb{C}$ de $P'/P$.\n(b) En déduire que $\\zeta$ est combinaison convexe de $z_1,\\dots,z_k$.\n\n2. Démontrer que si $z_1,\\dots,z_k$ sont imaginaires purs, alors toutes les racines de $P'$ sont imaginaires pures.\n\n3. On note $D$ (resp. $D'$) l'enveloppe convexe des racines de $P$ (resp. $P'$). Si $H$ est un demi-plan de $\\mathbb{C}$, on note $P_H$ la restriction à $H$ de la fonction polynomiale associée à $P$.\n(a) Démontrer $D'\\subset D$.\n(b) Soit $H$ un demi-plan rencontrant $D'$, i.e. $H\\cap D'\\neq\\emptyset$. Démontrer que $H$ contient l'une des racines de $P$ et en déduire que $P_H$ est surjectif.\n\n4. Soit $C$ un convexe du plan. On suppose que pour tout demi-plan $H$, soit $H\\cap C=\\emptyset$, soit $P_H$ est surjective. Démontrer $C\\subset D$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 5,
    "title": "Exercice V — Séries entières et théorèmes taubériens",
    "difficulty": "hard",
    "tags": [
     "power series",
     "Tauberian theorems",
     "real analysis"
    ],
    "statement": "Soit $\\sum a_nx^n$ et $\\sum b_nx^n$ deux séries entières à coefficients réels de rayon de convergence supérieur ou égal à $1$. On note respectivement $f$ et $g$ leurs sommes sur l'intervalle $]-1,1[$. On note, pour $n$ entier naturel, $s_n=\\sum_{k=0}^{n}a_k$ et $m_n=\\dfrac{s_0+\\cdots+s_n}{n+1}$.\n\n1. On suppose que $(b_n)_{n\\in\\mathbb{N}}$ est à valeurs strictement positives et que $\\sum b_n$ diverge.\n(a) Démontrer $\\lim_{x\\to1^-}g(x)=+\\infty$.\n(b) Soit $A$ un réel. On suppose que $(a_n/b_n)_{n\\in\\mathbb{N}}$ est à valeurs supérieures à $A$ à partir d'un certain rang. Démontrer :\n$$\\forall\\varepsilon\\in\\mathbb{R}_+^*,\\ \\exists\\eta\\in]0,2[,\\ \\forall x\\in]1-\\eta,1[,\\ \\frac{f(x)}{g(x)}>A-\\varepsilon.$$\n(c) En déduire que si $(a_n/b_n)_{n\\in\\mathbb{N}}$ admet une limite finie ou infinie dans $\\mathbb{R}\\cup\\{\\pm\\infty\\}$, alors on a $\\lim_{x\\to1^-}\\dfrac{f(x)}{g(x)}=\\lim\\dfrac{a_n}{b_n}$.\n(d) Démontrer, pour $x$ dans $]-1,1[$, $f(x)=(1-x)\\sum_{n=0}^{+\\infty}s_nx^n=(1-x)^2\\sum_{n=0}^{+\\infty}(n+1)m_nx^n$, puis en déduire que si $(m_n)_{n\\in\\mathbb{N}}$ admet une limite finie ou infinie dans $\\mathbb{R}\\cup\\{\\pm\\infty\\}$, alors on a $\\lim_{x\\to1^-}f(x)=\\lim m_n$.\n\n2. On suppose $a_n=1$ si $n$ est une puissance de $2$, i.e. $n\\in\\{1,2,4,8,\\dots\\}$ et $a_n=0$ sinon.\n(a) Justifier que le rayon de convergence de $\\sum a_nx^n$ est $1$.\n(b) Démontrer $\\lim_{x\\to1^-}(1-x)f(x)=0$.\n(c) On considère maintenant la série entière complexe $\\sum a_nz^n$ et on note $S$ sa somme sur le disque unité ouvert. Soit $p$ un entier naturel et $z$ une racine $2^p$-ième de l'unité dans $\\mathbb{C}$, i.e. $z^{2^p}=1$. Démontrer que $S$ n'admet pas de limite en ce point.\n(d) En déduire que $S$ n'admet de limite en aucun point du cercle unité.\n\n3. On suppose $a_n=1$ si $n$ est un carré, i.e. $n\\in\\{0,1,4,9,16,\\dots\\}$ et $a_n=0$ sinon. Démontrer $\\lim_{x\\to-1^+}f(x)=\\dfrac12$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "fr-agregation-docteurs-2023-general-01",
  "legacyId": -900011,
  "title": "Agrégation externe spéciale docteurs 2023 — Composition de mathématiques (exercices préliminaires 3, 4 et 5; partie du sujet)",
  "examType": "general",
  "year": 2023,
  "examNumber": 1,
  "durationMinutes": 360,
  "coefficient": 4,
  "source": "Official sujet, Agrégation externe spéciale docteurs (concours réservé aux docteurs), session 2023, composition de mathématiques, published by the jury at agreg.org. Subset transcribed: Exercices 3, 4, 5 of the preliminary part. https://agreg.org/data/uploads/sujets/MD/md23.pdf",
  "university": {
   "name": "FR - Agrégation externe spéciale docteurs (concours national, ministère de l'Éducation nationale)",
   "nameAr": "الأغريغاسيون الخارجية الخاصة بحاملي الدكتوراه",
   "slug": "fr-agregation-externe-speciale-docteurs"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 3,
    "title": "Exercice 3 — Valeurs d'adhérence d'une suite récurrente",
    "difficulty": "hard",
    "tags": [
     "sequences",
     "dynamical systems",
     "topology"
    ],
    "statement": "Soit $d\\in\\mathbb{N}\\setminus\\{0\\}$, $f$ une fonction continue de $\\mathbb{R}^d$ dans $\\mathbb{R}^d$ et $(u_n)_{n\\in\\mathbb{N}}$ une suite telle que pour tout $n\\in\\mathbb{N}$, $u_{n+1}=f(u_n)$.\n\n1. On suppose dans cette question que $(u_n)_{n\\in\\mathbb{N}}$ admet une valeur d'adhérence $\\ell$ et que, de plus, cette valeur d'adhérence est unique. On suppose par l'absurde que $(u_n)_{n\\in\\mathbb{N}}$ ne converge pas vers $\\ell$. Démontrer qu'il existe un réel $\\epsilon>0$ tel que l'ensemble $f(B(\\ell,\\epsilon))\\setminus B(\\ell,\\epsilon)$ contienne une infinité de termes de la suite, puis conclure.\n\n2. On suppose maintenant que $d=1$. Ainsi, $f$ est une fonction continue de $\\mathbb{R}$ dans $\\mathbb{R}$ et $(u_n)_{n\\in\\mathbb{N}}$ est une suite à valeurs réelles. On suppose de plus que la suite $(u_n)_{n\\in\\mathbb{N}}$ admet au moins une valeur d'adhérence et que $u_{n+1}-u_n\\longrightarrow_{n\\to+\\infty}0$.\na) Démontrer que l'ensemble des valeurs d'adhérence de $(u_n)_{n\\in\\mathbb{N}}$ est un intervalle $I$.\nb) Démontrer que pour tout $x$ dans $I$, $f(x)=x$.\nc) En déduire que la suite $(u_n)_{n\\in\\mathbb{N}}$ converge.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 4,
    "title": "Exercice 4 — Caractérisation de la loi normale (Bernstein)",
    "difficulty": "hard",
    "tags": [
     "probability",
     "characteristic functions",
     "normal distribution"
    ],
    "statement": "On rappelle que la loi d'une variable aléatoire réelle $X$ est entièrement déterminée par la fonction caractéristique de $X$ définie pour tout $t$ réel par : $\\varphi_X(t)=\\mathbb{E}(e^{itX})$.\n\nSoit $X$ et $Y$ deux variables aléatoires réelles indépendantes. On suppose que $X+Y$ et $X-Y$ sont indépendantes. On note enfin $\\varphi=\\varphi_{X+Y}$.\n\n1. Soit $s$ et $t$ deux réels. En calculant $\\varphi_{X+Y}(s)\\varphi_{X-Y}(t)$ de deux manières différentes, démontrer que $\\varphi_X(s+t)\\varphi_Y(s-t)=\\varphi_X(s)\\varphi_X(t)\\varphi_Y(s)\\varphi_Y(-t)$.\n\n2. En déduire que pour tous réels $s$ et $t$, $\\varphi(s+t)\\varphi(s-t)=\\varphi(s)^2|\\varphi(t)|^2$.\n\n3. Démontrer que $\\varphi$ ne s'annule pas sur $\\mathbb{R}$. On admet alors l'existence de deux fonctions $r$ et $\\theta$ continues de $\\mathbb{R}$ dans $\\mathbb{R}$ telles que pour tout $t$ dans $\\mathbb{R}$, $\\varphi(t)=\\exp(r(t)+i\\theta(t))$, et $\\theta(0)=0$.\n\n4. Démontrer que pour tout $t$ dans $\\mathbb{R}$ et pour tout $n$ dans $\\mathbb{Z}$, $r(nt)=n^2r(t)$ et $\\theta(nt)=n\\theta(t)$.\n\n5. En déduire qu'il existe $m$ dans $\\mathbb{R}$ et $\\sigma$ dans $\\mathbb{R}_+$ tels que pour tout $t$ dans $\\mathbb{R}$, $\\varphi(t)=\\exp\\left(imt-\\dfrac{\\sigma^2t^2}{2}\\right)$.\n\n6. Démontrer enfin que, si $X$ et $Y$ ne sont pas constantes presque sûrement, alors elles suivent une loi normale.\n\nIndication : On pourra utiliser sans démonstration le fait qu'une variable aléatoire $Z$ suivant une loi normale d'espérance $m$ et d'écart-type $\\sigma>0$ a une fonction caractéristique donnée par : $\\forall t\\in\\mathbb{R},\\ \\varphi_Z(t)=\\exp\\left(imt-\\dfrac{\\sigma^2t^2}{2}\\right)$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 5,
    "title": "Exercice 5 — Matrices semblables à $\\lambda A$",
    "difficulty": "hard",
    "tags": [
     "linear algebra",
     "similarity",
     "eigenvalues"
    ],
    "statement": "Soit $n\\in\\mathbb{N}\\setminus\\{0\\}$, $A\\in M_n(\\mathbb{C})$ et $\\lambda\\in\\mathbb{C}$ tels que $A$ et $\\lambda A$ sont semblables.\n\n1. On suppose dans cette question que $A$ est inversible. Démontrer que $\\lambda^n=1$.\n\n2. On suppose dans cette question que $\\lambda$ est une racine primitive $n$-ième de l'unité. Démontrer que $A$ est nilpotente ou diagonalisable.\n\n3. Donner, pour chaque racine $n$-ième de l'unité $\\lambda$ qui n'est pas primitive, un exemple de matrice $A\\in M_n(\\mathbb{C})$ inversible et non diagonalisable telle que $A$ est semblable à $\\lambda A$. L'entier $n$ est fixé quelconque dans $\\mathbb{N}\\setminus\\{0\\}$, on n'en prendra pas une valeur particulière.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "gb-cambridge-2023-general-01",
  "legacyId": -900012,
  "title": "Cambridge Part III 2023 — Paper 106 Functional Analysis (Questions 1–3 of 5; part of the paper)",
  "examType": "general",
  "year": 2023,
  "examNumber": 106,
  "durationMinutes": 180,
  "coefficient": null,
  "source": "Official past paper: University of Cambridge, Mathematical Tripos Part III, Paper 106 Functional Analysis, Monday 12 June 2023, Faculty of Mathematics. Subset: Questions 1-3. https://www.maths.cam.ac.uk/postgrad/part-iii/files/pastpapers/2023/Paper_106.pdf",
  "university": {
   "name": "GB - University of Cambridge",
   "nameAr": "جامعة كامبريدج",
   "slug": "gb-university-of-cambridge"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 1,
    "title": "Mazur's theorem and weak convergence",
    "difficulty": "hard",
    "tags": [
     "functional analysis",
     "weak convergence",
     "convexity"
    ],
    "statement": "State and prove Mazur's theorem.\n\nLet $X$ be a real normed space and $(x_n)$ be a sequence in $X$. Show that $x_n\\xrightarrow{w}0$ if and only if $f(x_n)\\to0$ for every $f\\in X^*$. Show that if $x_n\\xrightarrow{w}0$, then $(x_n)$ is bounded in norm. Show that the following two statements are equivalent:\n(i) $x_n\\xrightarrow{w}0$;\n(ii) For every infinite subset $M$ of $\\mathbb{N}$ and for every $\\epsilon>0$, there exists a finite subset $F$ of $M$ and a convex combination $y=\\sum_{n\\in F}t_nx_n$ of $x_n$, $n\\in F$, such that $\\|y\\|<\\epsilon$.\n\nDeduce that for any $p\\in(1,\\infty)$, if $(x_n)$ is a bounded sequence of pairwise disjointly supported elements of $\\ell_p$, then $x_n\\xrightarrow{w}0$. [Real sequences $a=(a_i)$ and $b=(b_i)$ are disjointly supported if the sets $\\{i\\in\\mathbb{N}:a_i\\neq0\\}$ and $\\{i\\in\\mathbb{N}:b_i\\neq0\\}$ are disjoint.]\n\nLet $A$ be a commutative unital $C^*$-algebra. Assume that $(a_n)$ is a bounded sequence in $A$ such that $\\varphi(a_n)\\to0$ for every character $\\varphi$ on $A$. Does it follow that $(a_n)$ converges weakly to $0$? Justify your answer.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 2,
    "title": "Holomorphic functional calculus and $R(K)$",
    "difficulty": "hard",
    "tags": [
     "Banach algebras",
     "functional calculus",
     "Runge theorem"
    ],
    "statement": "[Throughout this question you may assume results about the spectral theory of Banach algebras.]\n\nState the Holomorphic Functional Calculus.\n\nLet $K$ be a nonempty compact subset of $\\mathbb{C}$. Let $R(K)$ be the closure in $C(K)$ of rational functions without poles in $K$. Identify, with proof, the character space of $R(K)$.\n\nState and prove Runge's Approximation Theorem. Deduce that if $U$ is a nonempty open subset of $\\mathbb{C}$, then the algebra $R(U)$ of rational functions without poles in $U$ is dense in the locally convex space $\\mathcal{O}(U)$ of holomorphic functions on $U$.\n\nLet $A$ be a commutative unital Banach algebra. In what follows, given $x\\in A$, let $\\hat{x}$ denote the Gelfand transform of $x$, and for a holomorphic function $f$ on an open set containing $\\sigma_A(x)$ write $f(x)$ for the image of $f$ under the holomorphic functional calculus for $x$. Now let $x_1,x_2\\in A$ be elements such that $\\hat{x}_1=\\hat{x}_2$. Why is $\\sigma_A(x_1)=\\sigma_A(x_2)$? Let $U$ be an open subset of $\\mathbb{C}$ containing $\\sigma_A(x_1)$. Assume that there is an $f\\in\\mathcal{O}(U)$ such that $f(x_1)=f(x_2)$ and $f'(z)\\neq0$ for all $z\\in K$. Show that $x_1=x_2$. [Hint: Express $f(x_1)-f(x_2)$ as a product $u(x_1-x_2)$ and show that $u$ is invertible.]",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 3,
    "title": "Separability, reflexivity and Krein–Milman",
    "difficulty": "hard",
    "tags": [
     "functional analysis",
     "reflexivity",
     "Krein-Milman"
    ],
    "statement": "[Throughout this question you may assume the theorems of Mazur, Banach–Alaoglu and Goldstine. You may also assume any version of the Hahn–Banach theorems and the fact that $C(K)$ is separable for a compact metric space $K$.]\n\nShow that a normed space $X$ is separable if and only if the closed unit ball $B_{X^*}$ of $X^*$ is $w^*$-metrizable.\n\nProve that if a normed space $X$ is $w$-separable, then $X^*$ is $w^*$-separable. Must $X^*$ also be $w$-separable? Justify your answer.\n\nShow that a Banach space $X$ is reflexive if and only if its closed unit ball $B_X$ is weakly compact.\n\nState the Krein–Milman theorem. Show that if $X$ is a reflexive space, then $B_X=\\overline{\\mathrm{conv}}\\,\\mathrm{Ext}(B_X)$.\n\nLet $f:\\mathbb{Z}\\times\\mathbb{Z}\\to[0,1]$ be a function whose value at each point is the average of the values at the four neighbouring points:\n$$f(m,n)=\\tfrac14\\bigl(f(m+1,n)+f(m,n+1)+f(m-1,n)+f(m,n-1)\\bigr)\\quad(*)\\ \\text{for all }(m,n)\\in\\mathbb{Z}\\times\\mathbb{Z}.$$\nShow that $f$ must be constant. [Hint: Note that the set of all such functions is convex. What can you say about extreme points?]",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "gb-cambridge-2023-general-02",
  "legacyId": -900013,
  "title": "Cambridge Part III 2023 — Paper 201 Advanced Probability (Questions 1–3 of 6; part of the paper)",
  "examType": "general",
  "year": 2023,
  "examNumber": 201,
  "durationMinutes": 180,
  "coefficient": null,
  "source": "Official past paper: University of Cambridge, Mathematical Tripos Part III, Paper 201 Advanced Probability, Monday 5 June 2023, Faculty of Mathematics. Subset: Questions 1-3. https://www.maths.cam.ac.uk/postgrad/part-iii/files/pastpapers/2023/Paper_201.pdf",
  "university": {
   "name": "GB - University of Cambridge",
   "nameAr": "جامعة كامبريدج",
   "slug": "gb-university-of-cambridge"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 1,
    "title": "Conditional expectation and martingale convergence",
    "difficulty": "hard",
    "tags": [
     "probability",
     "martingales",
     "conditional expectation"
    ],
    "statement": "Let $Z$ be a random variable with $|Z|\\le1$. Let $(\\mathcal{F}_n)$ be a filtration and let $\\mathcal{F}_\\infty=\\sigma(\\bigcup_n\\mathcal{F}_n)$.\n(a) Show that $(\\mathbb{E}[Z\\mid\\mathcal{F}_n])$ is a martingale with respect to $(\\mathcal{F}_n)$.\n(b) Prove that $\\mathbb{E}[Z\\mid\\mathcal{F}_n]\\to\\mathbb{E}[Z\\mid\\mathcal{F}_\\infty]$ as $n\\to\\infty$ almost surely and in $L_1$. [You may assume the almost sure martingale convergence theorem.]\n(c) Let $(X_n)_n$ be a sequence of random variables with $|X_n|\\le1$ for all $n$ and $X_n\\to X$ as $n\\to\\infty$ almost surely and in $L_1$. Prove that $\\mathbb{E}[X_n\\mid\\mathcal{F}_n]\\to\\mathbb{E}[X\\mid\\mathcal{F}_\\infty]$ as $n\\to\\infty$ almost surely and in $L_1$. [Hint: Define $Z_n=\\sup_{m\\ge n}|X_m-X|$ and show first that $Z_n\\to0$ almost surely and in $L_1$.]",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 2,
    "title": "Supermartingales and random walk in $\\mathbb{Z}^3$",
    "difficulty": "hard",
    "tags": [
     "probability",
     "supermartingales",
     "random walk"
    ],
    "statement": "State the almost sure martingale convergence theorem. Suppose that $(X_n)_{n\\in\\mathbb{N}}$ is a nonnegative bounded supermartingale. Show that $\\mathbb{E}\\left[\\lim_{n\\to\\infty}X_n\\right]=\\lim_{n\\to\\infty}\\mathbb{E}[X_n]$.\n\nSuppose that $X$ is a discrete time simple symmetric random walk in $\\mathbb{Z}^3$, i.e. $X_n=\\sum_{i=1}^{n}\\xi_i$, where $(\\xi_i)$ is an i.i.d. sequence of random variables with distribution $P(\\xi_1=e_i)=P(\\xi_1=-e_i)=\\tfrac16$ for all $i\\in\\{1,2,3\\}$, where $e_i$ is the $i$-th standard basis vector. Let $(\\mathcal{F}_n)$ be its natural filtration.\n(a) For every $x\\in\\mathbb{Z}^3$ define $v(x)=P_x(\\exists n>0:X_n=0)$. Prove that $(v(X_n))$ is a supermartingale with respect to the filtration $(\\mathcal{F}_n)$.\n(b) Prove that $v(X_n)\\to0$ as $n\\to\\infty$ almost surely. [You may assume that $P_0(X_n\\text{ visits }0\\text{ infinitely often})=0$. You may use theorems from the course as long as they are stated clearly.]",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 3,
    "title": "Poisson sums and Stirling's formula",
    "difficulty": "hard",
    "tags": [
     "probability",
     "Poisson distribution",
     "Stirling formula"
    ],
    "statement": "Let $(X_i)_{i\\in\\mathbb{N}}$ be i.i.d. random variables distributed according to the Poisson distribution with parameter $1$. Set for every $n\\ge1$, $S_n=\\sum_{i=1}^{n}X_i$ and $Y_n=\\dfrac{S_n-n}{\\sqrt{n}}$.\n(a) Prove that $S_n$ has the Poisson distribution with parameter $n$. Writing $x^-=\\max(-x,0)$ prove that for all $a>0$, $P(Y_n^->a)\\le\\dfrac{1}{a^2}$.\n(b) Let $Y$ be a standard normal random variable. Show that $(Y_n^-)$ converges weakly to $Y^-$.\n(c) Show that $\\mathbb{E}[Y_n^-]\\to\\mathbb{E}[Y^-]$ as $n\\to\\infty$. [You may use the Cauchy–Schwarz inequality $\\mathbb{E}[XY]\\le\\sqrt{\\mathbb{E}[X^2]\\mathbb{E}[Y^2]}$ for random variables $X,Y$ without proof.]\n(d) Deduce Stirling's formula, i.e. that as $n\\to\\infty$, $n!\\sim\\sqrt{2\\pi n}\\left(\\dfrac{n}{e}\\right)^n$, where we write $a_n\\sim b_n$ to mean $a_n/b_n\\to1$ as $n\\to\\infty$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "hu-elte-2018-general-01",
  "legacyId": -900014,
  "title": "ELTE Budapest PhD in mathematics, May 2018 — Entrance Examination: 1. (ALG) Algebra (partial: this section only)",
  "examType": "general",
  "year": 2018,
  "examNumber": 1,
  "durationMinutes": 360,
  "coefficient": null,
  "source": "Official PhD entrance-examination paper (sample exam published by ELTE; 15 pages, Basic Mathematics plus 11 subject tests, candidates choose 3 subjects). Partial transcription: the 1. (ALG) Algebra section only. http://agostoni.web.elte.hu/msc/entrance_exam2018_PhD.pdf",
  "university": {
   "name": "HU - Eötvös Loránd University (ELTE)",
   "nameAr": "جامعة أوتفوش لوراند",
   "slug": "hu-elte"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 1,
    "title": "Linear transformation",
    "difficulty": "hard",
    "tags": [
     "linear algebra",
     "eigenvalues",
     "orthogonal matrix"
    ],
    "statement": "Let $B=\\{b_1,b_2,b_3\\}$ be a basis of the real vector space $V$. Take the linear transformation $\\varphi:V\\to V$ defined by $\\varphi(b_1)=\\varphi(b_2)=\\varphi(b_3)=b_1+b_2+b_3$. a) Write the matrix $A=[\\varphi]_B$ of the transformation $\\varphi$ relative to the basis $B$. b) Find the characteristic polynomial, eigenvalues and eigenvectors of $\\varphi$. c) Find an orthonormal basis for every eigenspace of $\\varphi$. d) Is there an orthogonal matrix $S\\in\\mathbb{R}^{3\\times3}$ such that $S^{-1}AS$ is diagonal? (Note that a matrix $B\\in\\mathbb{R}^{n\\times n}$ is orthogonal if the transpose of $B$ is equal to the inverse of $B$.)",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 2,
    "title": "Invariant subspaces",
    "difficulty": "hard",
    "tags": [
     "linear algebra",
     "invariant subspace"
    ],
    "statement": "If $\\varphi:V\\to V$ is a linear transformation of the vector space $V$ then a subspace $U\\le V$ is called $\\varphi$-invariant if for every vector $u\\in U$ we have $\\varphi(u)\\in U$. For example, $\\{0\\}$ and $V$ are always $\\varphi$-invariant. (These are called the trivial invariant subspaces.) a) Give an example of a vector space $V$ (with $\\dim V>1$) and a linear transformation $\\varphi$ so that there are no non-trivial $\\varphi$-invariant subspaces in $V$. b) Let $V$ be a vector space of uncountable dimension and let $\\varphi:V\\to V$ be a linear transformation. Show that $V$ must have a non-trivial $\\varphi$-invariant subspace. (Justify your answer in both parts.)",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 3,
    "title": "Number of subgroups of $S_n$",
    "difficulty": "hard",
    "tags": [
     "group theory",
     "permutations"
    ],
    "statement": "Let $S_n$ be the group of all permutations on $n$ letters and let $s_n$ denote the number of subgroups in $S_n$. Prove that for $n\\ge 3$ we have $(n-2)!<s_n<2^{\\,n!-1}$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 4,
    "title": "Regular rings",
    "difficulty": "hard",
    "tags": [
     "ring theory",
     "ideals"
    ],
    "statement": "A (not necessarily commutative) ring $R$ (possibly without an identity element) is called (von Neumann) regular if for every $a\\in R$ there exists an element $x\\in R$ such that $axa=a$. Prove that for an arbitrary ring $R$ and an ideal $I$ of $R$: $R$ is regular $\\iff$ both the ideal $I$ as a ring and the quotient ring $R/I$ are regular.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "hu-elte-2018-general-02",
  "legacyId": -900015,
  "title": "ELTE Budapest PhD in mathematics, May 2018 — Entrance Examination: 4. (ANA) Analysis (real and complex) (partial: this section only)",
  "examType": "general",
  "year": 2018,
  "examNumber": 2,
  "durationMinutes": 360,
  "coefficient": null,
  "source": "Official PhD entrance-examination paper (sample exam published by ELTE; 15 pages, Basic Mathematics plus 11 subject tests, candidates choose 3 subjects). Partial transcription: the 4. (ANA) Analysis (real and complex) section only. http://agostoni.web.elte.hu/msc/entrance_exam2018_PhD.pdf",
  "university": {
   "name": "HU - Eötvös Loránd University (ELTE)",
   "nameAr": "جامعة أوتفوش لوراند",
   "slug": "hu-elte"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 1,
    "title": "Distance to a hyperbola",
    "difficulty": "medium",
    "tags": [
     "analysis",
     "optimisation"
    ],
    "statement": "Compute the distance between the point $(5,5)$ and the hyperbola $xy=4$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 2,
    "title": "Iterates of a polynomial",
    "difficulty": "hard",
    "tags": [
     "analysis",
     "iteration",
     "polynomials"
    ],
    "statement": "For any $f:\\mathbb{R}\\to\\mathbb{R}$ and for any $n\\in\\mathbb{N}$ one defines $f^{\\circ n}$ recursively by $f^{\\circ1}:=f$ and $f^{\\circ n+1}:=f\\circ f^{\\circ n}$. Does there exist some $c\\in\\mathbb{R}$ such that the polynomial $p(x)=x^{2018}+cx^2$ has the property that for any $a\\in\\mathbb{R}$ the sequence $a_n:=p^{\\circ n}(a)$ either diverges to infinity or converges to $0$?",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 3,
    "title": "Continuity and differentiability",
    "difficulty": "hard",
    "tags": [
     "multivariable analysis",
     "continuity",
     "differentiability"
    ],
    "statement": "Is the function $f(x,y,z)=\\begin{cases}\\dfrac{xyz}{x^2+y^2+z^2}&\\text{if }(x,y,z)\\ne(0,0,0)\\\\0&\\text{if }(x,y,z)=(0,0,0)\\end{cases}$ continuous? Is $f$ differentiable at $(0,0,0)$?",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 5,
    "title": "Complex contour integral",
    "difficulty": "hard",
    "tags": [
     "complex analysis",
     "residues"
    ],
    "statement": "Let $C$ be the unit circle in the complex plane with positive orientation. Calculate $\\int_C\\dfrac{dz}{\\sin^3(z)}$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "hu-elte-2018-general-03",
  "legacyId": -900016,
  "title": "ELTE Budapest PhD in mathematics, May 2018 — Entrance Examination: 3. (COM) Combinatorics (partial: this section only)",
  "examType": "general",
  "year": 2018,
  "examNumber": 3,
  "durationMinutes": 360,
  "coefficient": null,
  "source": "Official PhD entrance-examination paper (sample exam published by ELTE; 15 pages, Basic Mathematics plus 11 subject tests, candidates choose 3 subjects). Partial transcription: the 3. (COM) Combinatorics section only. http://agostoni.web.elte.hu/msc/entrance_exam2018_PhD.pdf",
  "university": {
   "name": "HU - Eötvös Loránd University (ELTE)",
   "nameAr": "جامعة أوتفوش لوراند",
   "slug": "hu-elte"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 1,
    "title": "Inclusion-exclusion identity",
    "difficulty": "medium",
    "tags": [
     "combinatorics",
     "inclusion-exclusion"
    ],
    "statement": "Show that for any non-negative integer $n$, the equation $\\sum_{k=0}^{n}(-1)^k\\binom{n}{k}(n-k)^n=n!$ holds.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 2,
    "title": "Diplomats around a round table",
    "difficulty": "hard",
    "tags": [
     "combinatorics"
    ],
    "statement": "At an international meeting, each of some $11$ countries are represented by $5$ diplomats who will be sitting around a round table. Is it possible to seat the diplomats so that for any two countries some of their diplomats are sitting next to each other?",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 3,
    "title": "Multiple with digits 0 and 1",
    "difficulty": "medium",
    "tags": [
     "number theory",
     "pigeonhole principle"
    ],
    "statement": "Show that any positive integer $n$ has a multiple which (written in decimal system) contains only digits $0$ and $1$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 4,
    "title": "Connectivity of cubic graphs",
    "difficulty": "hard",
    "tags": [
     "graph theory",
     "connectivity"
    ],
    "statement": "Show that a $3$-regular simple graph is $k$-connected (that is, $k$-vertex-connected) if and only if it is $k$-edge-connected.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "ir-sanjesh-2025-general-01",
  "legacyId": -900017,
  "title": "ایران — آزمون دکتری ریاضی ۱۴۰۴ (سنجش) — مبانی علوم ریاضی (جزئی)",
  "examType": "general",
  "year": 2025,
  "examNumber": 1,
  "durationMinutes": 135,
  "coefficient": null,
  "source": "آزمون ورودی دوره دکتری تخصصی (Ph.D) رشته ریاضی (کد ۲۲۳۳) سازمان سنجش آموزش کشور، سال ۱۴۰۴، بخش مبانی علوم ریاضی. Transcription partielle (2 questions lisibles seulement, Q3 et Q4 de la section مبانی علوم ریاضی) d'après l'échantillon public du livre «همه سوال‌های دکترای تخصصی ریاضی ۱۴۰۴-۱۴۰۵» (نشر پردازش) qui republie les questions de l'examen national ; le دفترچه officiel ۱۴۰۳/۱۴۰۴ est un PDF scanné sans couche texte exploitable. https://pardazesh.org/wp-content/uploads/2026/10/SITE-.-DOC.RIYAZI.pdf",
  "university": {
   "name": "IR - سازمان سنجش آموزش کشور (National Organization for Educational Testing)",
   "nameAr": "منظمة سنجش للتعليم (إيران)",
   "slug": "ir-sanjesh"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 1,
    "title": "رابطه‌های هم‌ارزی",
    "difficulty": "easy",
    "tags": [
     "منطق",
     "رابطه هم‌ارزی",
     "مبانی علوم ریاضی"
    ],
    "statement": "**۳.** کدام گزینه در مورد رابطه‌های هم‌ارزی درست است؟\n\n۱) هر ردهٔ هم‌ارزی در رابطهٔ هم‌ارزی، شامل فقط یک عضو است.\n\n۲) بر روی یک مجموعهٔ دلخواه $A$، ممکن است نتوان هیچ رابطهٔ هم‌ارزی تعریف کرد.\n\n۳) هر رابطهٔ هم‌ارزی در مجموعهٔ $A$، این مجموعه را به زیرمجموعه‌های ناتهیِ دو به دو از هم جدا، افراز می‌کند.\n\n۴) اگر $R$ یک رابطهٔ هم‌ارزی در مجموعهٔ $A$ باشد، آنگاه $R\\subseteq A\\times A$ نامتقارن است.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 2,
    "title": "لم زرن و اصل انتخاب",
    "difficulty": "easy",
    "tags": [
     "اصل انتخاب",
     "لم زرن",
     "مبانی علوم ریاضی"
    ],
    "statement": "**۴.** کدام گزینه رابطهٔ بین لم زرن و اصل انتخاب را به‌درستی بیان می‌کند؟\n\n۱) لم زرن اکیداً از اصل انتخاب ضعیف‌تر است.\n\n۲) لم زرن و اصل انتخاب معادل هستند.\n\n۳) لم زرن فقط برای مجموعه‌های متناهیِ جزئی‌مرتب به کار می‌رود.\n\n۴) اصل انتخاب، لم زرن را نتیجه می‌دهد ولی عکس آن برقرار نیست.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "ma-agregation-cpa-2017-general-01",
  "legacyId": -900018,
  "title": "Maroc — Agrégation (accès au CPA, équivalent) 2017 — Algèbre et géométrie, Problème 1 (partiel)",
  "examType": "general",
  "year": 2017,
  "examNumber": 1,
  "durationMinutes": 240,
  "coefficient": null,
  "source": "ÉQUIVALENT (pas un concours doctoral) : Concours d'accès au cycle de préparation à l'agrégation de Mathématiques, session juillet 2017, Rabat (Maroc), épreuve d'algèbre et de géométrie (4 h). Transcription partielle : Problème 1, Préliminaire et Partie 1 (questions 1 à 5) seulement, d'après le PDF scanné hébergé sur archive.org. https://ia801907.us.archive.org/3/items/epreuve-d-entree-agregation-rabat-2017-algebre-et-geom/Epreuve%20%20d%27Entr%C3%A9e%20agr%C3%A9gation%20%20_%20RABAT%20%202017-Alg%C3%A8bre%20et%20G%C3%A9om.pdf",
  "university": {
   "name": "MA - Concours d'accès au cycle de préparation à l'agrégation de Mathématiques (Rabat)",
   "nameAr": "مباراة الولوج إلى سلك تحضير التبريز في الرياضيات (الرباط)",
   "slug": "ma-agregation-cpa-rabat"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 1,
    "title": "Préliminaire : ordre d'un élément",
    "difficulty": "medium",
    "tags": [
     "groupes",
     "ordre",
     "groupe cyclique"
    ],
    "statement": "Notations du sujet : pour $n>1$, $I_n$ désigne l'ensemble des éléments inversibles de l'anneau $(\\mathbb{Z}/n\\mathbb{Z},+,\\times)$ et $N_n$ l'ensemble des éléments non inversibles. Pour un groupe fini $(G,\\cdot)$ d'élément neutre $1_G$ et $a\\in G$, on appelle ordre de $a$, noté $\\omega(a)$, le plus petit élément de l'ensemble $\\{k\\in\\mathbb{N}^* : a^k=1_G\\}$ ; $G$ est dit cyclique s'il est fini et engendré par un seul élément.\n\n**1.** Soit $(G,\\cdot)$ un groupe fini d'élément neutre $1_G$.\n\n(a) Montrer que pour tout élément $a$ de $G$, $\\omega(a)$ existe et que $0<\\omega(a)\\le \\mathrm{card}(G)$.\n\n(b) Montrer qu'un groupe $G$ est cyclique si et seulement si il existe $a\\in G$ tel que $\\mathrm{card}(G)=\\omega(a)$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 2,
    "title": "Éléments inversibles de Z/nZ",
    "difficulty": "medium",
    "tags": [
     "anneaux",
     "arithmétique",
     "pgcd"
    ],
    "statement": "**2.** Soient $a\\in\\mathbb{Z}$ et $n\\in\\mathbb{N}$ tels que $n>1$. Démontrer que $\\bar a$ est inversible dans $(\\mathbb{Z}/n\\mathbb{Z},+,\\times)$ si et seulement si $\\mathrm{pgcd}(a,n)=1$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 3,
    "title": "Groupe des unités",
    "difficulty": "medium",
    "tags": [
     "groupe des unités",
     "anneaux"
    ],
    "statement": "**3.** Soit $n\\in\\mathbb{N}$ tel que $n>1$. Montrer que $(I_n,\\times)$ est un groupe commutatif.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 4,
    "title": "Unités modulo 10",
    "difficulty": "easy",
    "tags": [
     "groupe des unités",
     "ordre",
     "groupe cyclique"
    ],
    "statement": "**4.** Sans justification, énumérer, dans un tableau ayant deux rangées, les éléments de $I_{10}$ avec leurs ordres. Ce groupe $(I_{10},\\times)$ est-il cyclique ?",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 5,
    "title": "Unités modulo 12",
    "difficulty": "easy",
    "tags": [
     "groupe des unités",
     "ordre",
     "groupe cyclique"
    ],
    "statement": "**5.** Sans justification, énumérer, dans un tableau ayant deux rangées, les éléments de $I_{12}$ avec leurs ordres. Ce groupe $(I_{12},\\times)$ est-il cyclique ?",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "ma-agregation-cpa-2017-general-02",
  "legacyId": -900019,
  "title": "Maroc — Agrégation (accès au CPA, équivalent) 2017 — Analyse et probabilités, Exercice 1",
  "examType": "general",
  "year": 2017,
  "examNumber": 1,
  "durationMinutes": 240,
  "coefficient": null,
  "source": "ÉQUIVALENT (pas un concours doctoral) : Concours d'accès au cycle de préparation à l'agrégation de Mathématiques, session juillet 2017, Rabat (Maroc), épreuve d'analyse et probabilités (4 h). Transcription partielle : Exercice 1 seulement (questions 1 à 3), d'après le même PDF scanné hébergé sur archive.org. https://ia801907.us.archive.org/3/items/epreuve-d-entree-agregation-rabat-2017-algebre-et-geom/Epreuve%20%20d%27Entr%C3%A9e%20agr%C3%A9gation%20%20_%20RABAT%20%202017-Alg%C3%A8bre%20et%20G%C3%A9om.pdf",
  "university": {
   "name": "MA - Concours d'accès au cycle de préparation à l'agrégation de Mathématiques (Rabat)",
   "nameAr": "مباراة الولوج إلى سلك تحضير التبريز في الرياضيات (الرباط)",
   "slug": "ma-agregation-cpa-rabat"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 1,
    "title": "Distance entre lois discrètes",
    "difficulty": "medium",
    "tags": [
     "probabilités",
     "variables aléatoires discrètes",
     "séries"
    ],
    "statement": "Toutes les variables aléatoires discrètes de cet exercice sont définies sur le même espace probabilisé $(\\Omega,\\mathcal{A},P)$.\n\n**1.** Soient $X$, $Y$ et $Z$ trois variables aléatoires à valeurs dans $\\mathbb{N}$.\n\n(a) Justifier la convergence de la série de terme général $|P(X=n)-P(Y=n)|$. On note\n\n$$d(X,Y)=\\frac12\\sum_{n=0}^{+\\infty}|P(X=n)-P(Y=n)|.$$\n\n(b) Que dire des variables $X$ et $Y$ lorsque $d(X,Y)=0$ ? Donner un exemple simple de deux variables aléatoires non presque sûrement égales et telles que $d(X,Y)=0$.\n\n(c) Prouver l'inégalité $d(X,Z)\\le d(X,Y)+d(Y,Z)$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 2,
    "title": "Majoration par les événements",
    "difficulty": "medium",
    "tags": [
     "probabilités",
     "distance en variation totale"
    ],
    "statement": "**2.** (a) On pose $A=\\{k\\in\\mathbb{N} : P(X=k)\\ge P(Y=k)\\}$. Vérifier l'égalité : $d(X,Y)=|P(X\\in A)-P(Y\\in A)|$.\n\n(b) Soit $B$ une partie de $\\mathbb{N}$. Prouver l'inégalité :\n\n$$|P(X\\in B)-P(Y\\in B)|\\le d(X,Y).$$\n\nOn pourra faire intervenir les parties $B\\cap A$ et $B\\cap A^c$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 3,
    "title": "Bernoulli contre Poisson",
    "difficulty": "medium",
    "tags": [
     "probabilités",
     "loi de Bernoulli",
     "loi de Poisson"
    ],
    "statement": "**3.** Soit $p\\in\\left]0,1\\right[$. Soient $X$ une variable aléatoire discrète suivant la loi de Bernoulli de paramètre $p$ et $Y$ une variable aléatoire discrète suivant la loi de Poisson de paramètre $p$.\n\n(a) Justifier pour tout réel $x$, l'inégalité $e^x\\ge 1+x$.\n\n(b) Établir l'égalité $d(X,Y)=p(1-e^{-p})$ et en déduire la majoration $d(X,Y)\\le p^2$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "my-usm-2008-general-01",
  "legacyId": -900020,
  "title": "MSc/postgraduate course examination equivalent (NOT PhD qualifying) — MAT 517 Computational Linear Algebra and Function Approximation, Universiti Sains Malaysia, November 2008",
  "examType": "general",
  "year": 2008,
  "examNumber": 1,
  "durationMinutes": 180,
  "coefficient": null,
  "source": "Official Universiti Sains Malaysia first-semester examination paper 2008/2009, MAT 517 Computational Linear Algebra and Function Approximation, November 2008, duration 3 hours, answer all four questions; bilingual English/Malay paper, English version transcribed; partial transcription (Questions 3 and 4). http://eprints.usm.my/17952/1/MAT_517_-_COMPUTATIONAL_LINEAR_ALGEBRA_AND_FUNCTION_NOV_08.pdf",
  "university": {
   "name": "MY - Universiti Sains Malaysia",
   "nameAr": "جامعة العلوم الماليزية",
   "slug": "my-universiti-sains-malaysia"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 3,
    "title": "Hermite interpolation",
    "difficulty": "medium",
    "tags": [
     "numerical analysis",
     "interpolation"
    ],
    "statement": "(a) If $f\\in C^1[a,b]$ and $x_0,\\dots,x_n\\in[a,b]$ are distinct, show that $H_{2n+1}(x)$, the Hermite polynomial of degree at most $2n+1$, is the unique polynomial of least degree agreeing with $f$ and $f'$ at $x_0,\\dots,x_n\\in[a,b]$. [Hint: Assume that $P(x)$ is another such polynomial with $P(x_k)=f(x_k)$ and $P'(x_k)=f'(x_k)$, for $k=0,1,\\dots,n$, and the degree of $P(x)$ is at most $2n+1$. Let $D(x)=H_{2n+1}(x)-P(x)$.]\n\n(b) The data from the observations of a car traveling along a straight road are given in the following table, where the time is in seconds, the distance is in metres, and the speed is in metres per second.\n\n| Time | 0 | 3 | 5 |\n|---|---|---|---|\n| Distance | 0 | 69 | 117 |\n| Speed | 22 | 23 | 24 |\n\n(i) Use a Hermite polynomial to predict the position of the car and its speed when $t=4$ seconds.\n\n(ii) Use a clamped cubic spline, $s(x)=s_i(x)=a_i+b_i(x-x_i)+c_i(x-x_i)^2+d_i(x-x_i)^3$ for $x\\in[x_i,x_{i+1}]$ for each $i=0,1$, in order to obtain a corresponding result to part (i). Do you think this gives you a better result?",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 4,
    "title": "Least squares line and Chebyshev polynomials",
    "difficulty": "medium",
    "tags": [
     "least squares",
     "chebyshev polynomials"
    ],
    "statement": "(a) The following data show a relation between blood sugar levels and cholesterol levels (in mg/dL) for 10 different patients (blood sugar level $x$, cholesterol level $y$): $(130,170)$, $(138,160)$, $(142,173)$, $(159,181)$, $(165,201)$, $(180,215)$, $(200,192)$, $(210,240)$, $(230,260)$, $(250,290)$, with $\\sum x_i=1804$, $\\sum y_i=2082$, $\\sum x_i^2=340514$, $\\sum x_iy_i=390490$.\n\n(i) State the normal equations which are obtained when fitting the best least squares line, $y=a_0+a_1x$, to the above data.\n\n(ii) Thus, find the linear least squares polynomial fitting these data.\n\n(iii) A cholesterol level of below 200 mg/dL is desirable. Based on your result in part (ii), what is the corresponding desirable blood sugar level for a person? Compare your result to the normal blood sugar level, which is below 140 mg/dL.\n\n(b) For $x\\in[-1,1]$, the monic Chebyshev polynomials $\\{\\tilde T_n(x)\\}$ are derived from the Chebyshev polynomial $T_n(x)=\\cos[n\\arccos x]$, for each $n\\ge 0$.\n\n(i) Write down the set of monic Chebyshev polynomials $\\{\\tilde T_0,\\tilde T_1,\\tilde T_2,\\tilde T_3,\\tilde T_4\\}$.\n\n(ii) Show that $\\tilde T_2(x)=x\\tilde T_1(x)-\\tfrac12\\tilde T_0(x)$ and $\\tilde T_{n+1}(x)=x\\tilde T_n(x)-\\tfrac14\\tilde T_{n-1}(x)$, for $n\\ge 2$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "my-usm-2014-general-01",
  "legacyId": -900021,
  "title": "MSc/postgraduate course examination equivalent (NOT PhD qualifying) — MAT 517 Computational Linear Algebra, Universiti Sains Malaysia, December 2014/January 2015",
  "examType": "general",
  "year": 2014,
  "examNumber": 1,
  "durationMinutes": 180,
  "coefficient": null,
  "source": "Official Universiti Sains Malaysia first-semester examination paper 2014/2015, MAT 517 Computational Linear Algebra, December 2014/January 2015, duration 3 hours, answer all ten questions; bilingual English/Malay paper, English version transcribed; partial transcription (Questions 3, 8, 9, 10). http://eprints.usm.my/30313/1/MAT_517_-_NAA.pdf",
  "university": {
   "name": "MY - Universiti Sains Malaysia",
   "nameAr": "جامعة العلوم الماليزية",
   "slug": "my-universiti-sains-malaysia"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 3,
    "title": "Conditioning of eigenvalue problems",
    "difficulty": "medium",
    "tags": [
     "numerical linear algebra",
     "eigenvalues"
    ],
    "statement": "Let $$A=\\begin{pmatrix}-1&1&3\\\\0&5&2\\\\0&0&7\\end{pmatrix},\\qquad B=\\begin{pmatrix}1&0&0\\\\1&10&0\\\\1&1&9.8\\end{pmatrix}.$$ Explain why the eigenvalue problem associated with $A$ is better conditioned compared to the eigenvalue problem associated with $B$. [10 marks]",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 8,
    "title": "Least squares via QR",
    "difficulty": "medium",
    "tags": [
     "least squares",
     "qr factorization"
    ],
    "statement": "Consider the problem of minimizing $\\|b-Ax\\|_2^2$.\n\n(a) Let the reduced QR factorization of $A\\in\\mathbb R^{m\\times n}$ be given by $A=Q_1R_1$, where $Q_1\\in\\mathbb R^{m\\times n}$ has orthogonal columns and $R_1\\in\\mathbb R^{n\\times n}$ is upper triangular. Show that $$\\|b-Ax\\|_2^2=\\|c_1-R_1x\\|_2^2+\\|c_2\\|_2^2,\\tag{1}$$ where $c_1\\in\\mathbb R^n$ is the first $n$ entries of vector $Q_1^{\\top}b$ and $c_2\\in\\mathbb R^{m-n}$ is the last $m-n$ entries of vector $Q_1^{\\top}b$.\n\n(b) Assuming that the reduced QR factorization of $A$ exists, use the results in (1) to write down an algorithm for computing the least squares solution of $Ax=b$, based on the QR method. [20 marks]",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 9,
    "title": "Power method with shift",
    "difficulty": "medium",
    "tags": [
     "eigenvalues",
     "power method"
    ],
    "statement": "Consider the matrix $$A=\\begin{pmatrix}3&2\\\\0&2.9\\end{pmatrix}.$$\n\n(a) Let $x^{(0)},x^{(1)},x^{(2)}$ be the sequence of the approximation of the eigenvector of $A$ (associated with the largest eigenvalue) obtained using the Power method. Starting with $x^{(0)}=[0.5,\\,0.5]^{\\top}$, find $x^{(1)}$, $x^{(2)}$ and an estimate for the largest eigenvalue after 2 steps.\n\n(b) Apply a shift of $\\sigma=2.8$ and perform 2 steps of the Power method on the shifted matrix $A-\\sigma I$ starting with $x^{(0)}=[0.5,\\,0.5]^{\\top}$. Compute an estimate for the largest eigenvalue of $A$ and compare with the results you obtain in part (a). Which method gives you a better estimate? Explain your observation. [30 marks]",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 10,
    "title": "LU factorization with partial pivoting",
    "difficulty": "medium",
    "tags": [
     "numerical linear algebra",
     "lu factorization"
    ],
    "statement": "Let $$A=\\begin{pmatrix}2&1&1&0\\\\4&3&3&1\\\\8&7&9&5\\\\6&7&9&8\\end{pmatrix}.$$ Use partial pivoting to factor $A$ into the form $PA=LU$ where $P$ is a permutation matrix, $L$ is a unit lower triangular matrix and $U$ is an upper triangular matrix. Use this factorization to solve the linear equation: $$\\begin{pmatrix}2&1&1&0\\\\4&3&3&1\\\\8&7&9&5\\\\6&7&9&8\\end{pmatrix}\\begin{pmatrix}x_1\\\\x_2\\\\x_3\\\\x_4\\end{pmatrix}=\\begin{pmatrix}1\\\\-2\\\\1\\\\2\\end{pmatrix}.$$ [30 marks]",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "nl-mastermath-leiden-2016-general-01",
  "legacyId": -900022,
  "title": "Mastermath Algebraic Geometry – Final Exam 31 May 2016 (Questions 1, 2, 3 and 6 of 6; part of the paper)",
  "examType": "general",
  "year": 2016,
  "examNumber": 1,
  "durationMinutes": 180,
  "coefficient": null,
  "source": "Mastermath (Dutch national master's programme) Algebraic Geometry final exam, 31 May 2016, 3 hours, published on Leiden University mathematics pages (teachers Robin de Jong, David Holmes). Subset: Questions 1, 2, 3, 6. Throughout, k denotes an algebraically closed field. https://pub.math.leidenuniv.nl/~holmesdst/teaching/2016-2017/Mastermath_AG/final_exam_spring_2016.pdf",
  "university": {
   "name": "NL - Leiden University (Mastermath)",
   "nameAr": "جامعة لايدن (برنامج الماستر الوطني الهولندي)",
   "slug": "nl-leiden-university-mastermath"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 1,
    "title": "Nullstellensatz and surjectivity of a morphism",
    "difficulty": "hard",
    "tags": [
     "algebraic geometry",
     "Nullstellensatz",
     "affine varieties"
    ],
    "statement": "Throughout, $k$ denotes an algebraically closed field, and all varieties we consider are varieties over the field $k$.\n\n1. (a) State the Nullstellensatz.\n(b) Let $m$ and $n$ be positive integers. Let $f_1,\\dots,f_n\\in k[x_1,\\dots,x_m]$ and consider the morphism $\\varphi:\\mathbb{A}^m\\to\\mathbb{A}^n$ given by $\\varphi(P):=(f_1(P),\\dots,f_n(P))$. Show that $\\varphi$ is surjective if and only if for all $a_1,\\dots,a_n\\in k$ the ideal $(f_1-a_1,\\dots,f_n-a_n)$ is not the whole ring $k[x_1,\\dots,x_m]$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 2,
    "title": "$\\mathbb{P}^1\\times\\mathbb{P}^1$ versus $\\mathbb{P}^2$",
    "difficulty": "hard",
    "tags": [
     "algebraic geometry",
     "projective varieties",
     "function fields"
    ],
    "statement": "2. (a) Show that $\\mathbb{P}^1\\times\\mathbb{P}^1$ is a projective variety. That is, give a projective variety $Z\\subset\\mathbb{P}^N$ for some $N$ together with an isomorphism $\\psi:\\mathbb{P}^1\\times\\mathbb{P}^1\\to Z$.\n(b) Show that $\\mathbb{P}^1\\times\\mathbb{P}^1$ is irreducible.\n(c) Show that $\\mathbb{P}^1\\times\\mathbb{P}^1$ and $\\mathbb{P}^2$ have isomorphic function fields.\n(d) Show that $\\mathbb{P}^1\\times\\mathbb{P}^1$ and $\\mathbb{P}^2$ are not isomorphic.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 3,
    "title": "Riemann–Roch and Serre duality on curves",
    "difficulty": "hard",
    "tags": [
     "algebraic geometry",
     "Riemann-Roch",
     "curves"
    ],
    "statement": "3. Let $X$ be a smooth irreducible projective curve of genus $g$. Let $D$ be a divisor on $X$. Let $K$ be a canonical divisor on $X$.\n(a) State the Riemann–Roch theorem applied to $D$.\n(b) State Serre Duality applied to $D$.\n(c) Let $f\\in K(X)^*$. Show that $\\deg(\\mathrm{div}(f))=0$.\n(d) Show that $H^0(X,D)=\\{0\\}$ if $\\deg D<0$.\n(e) Show that $\\dim H^0(X,D)=\\deg D+1-g$ if $\\deg D>\\deg K$.\n(f) Let $P\\in X$. Show that $\\mathcal{O}_X(X\\setminus\\{P\\})$ is infinite dimensional.\n(g) Show that $X\\setminus\\{P\\}$ is not projective.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 6,
    "title": "Complex manifolds versus algebraic varieties",
    "difficulty": "hard",
    "tags": [
     "algebraic geometry",
     "complex manifolds",
     "k-spaces"
    ],
    "statement": "6. Note that in this course complex manifolds were not required to be Hausdorff or second countable.\n(a) State the definition of a $k$-space.\n(b) Give an example of a $\\mathbb{C}$-space which is a complex manifold but is not an algebraic variety over $\\mathbb{C}$. Prove your answer.\n(c) Give an example of a $\\mathbb{C}$-space which is an algebraic variety over $\\mathbb{C}$ but is not a complex manifold. Prove your answer.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "nl-mastermath-leiden-2016-general-02",
  "legacyId": -900023,
  "title": "Mastermath Functional Analysis 2015–2016, Exam 12 January 2016 (Questions 2–5 of 6; part of the paper)",
  "examType": "general",
  "year": 2016,
  "examNumber": 2,
  "durationMinutes": 180,
  "coefficient": null,
  "source": "Mastermath (Dutch national master's programme) Functional Analysis exam, 12 January 2016, 10:00-13:00, Leiden University archive (examiners François Genoud, TU Delft; Onno van Gaans, Leiden University). Subset: Questions 2-5. https://www.student.universiteitleiden.nl/binaries/content/assets/science/mi/ads/fa2015-exam-20160112.pdf",
  "university": {
   "name": "NL - Leiden University (Mastermath)",
   "nameAr": "جامعة لايدن (برنامج الماستر الوطني الهولندي)",
   "slug": "nl-leiden-university-mastermath"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 2,
    "title": "Hahn–Banach and weak convergence",
    "difficulty": "hard",
    "tags": [
     "functional analysis",
     "Hahn-Banach",
     "weak convergence"
    ],
    "statement": "2. (15 points) Let $(X,\\|\\cdot\\|)$ be a real normed vector space.\n(a) Let $M$ be a subspace of $X$ and $f$ a linear functional on $M$ such that $|f(x)|\\le\\|x\\|$ for all $x\\in M$. Show that $f$ extends to a linear functional $F$ on $X$ satisfying $|F(x)|\\le\\|x\\|$ for all $x\\in X$.\n(b) Given $x_0\\in X$, show that there exists $F\\in X^*$ such that $F(x_0)=\\|x_0\\|$ and $|F(x)|\\le\\|x\\|$ for all $x\\in X$.\n(c) Define $\\|F\\|$ for $F\\in X^*$, and deduce from part (b) that $\\|x\\|=\\sup\\{|F(x)|:F\\in X^*,\\|F\\|\\le1\\}$, for all $x\\in X$.\n(d) Consider a sequence $\\{x_n\\}\\subset X$ and suppose $x_n\\rightharpoonup x$ weakly in $X$. Show that $\\{\\|x_n\\|\\}\\subset\\mathbb{R}$ is bounded and that $\\|x\\|\\le\\liminf_{n\\to\\infty}\\|x_n\\|$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 3,
    "title": "Volterra operator on $C[0,5]$",
    "difficulty": "hard",
    "tags": [
     "functional analysis",
     "compact operators",
     "spectrum"
    ],
    "statement": "3. (20 points) Consider the Banach space $X=C[0,5]$ consisting of all complex valued continuous functions on the interval $[0,5]$ endowed with the supremum norm $\\|f\\|_\\infty=\\sup\\{|f(x)|:x\\in[0,5]\\}$. Consider the bounded linear operator $T:X\\to X$ given by $(Tf)(x)=\\int_0^x f(t)\\,dt$, $x\\in[0,5]$, $f\\in C[0,5]$.\n(a) Show that $T$ is compact.\n(b) Show that $0$ is the only eigenvalue of $T$.\n(c) Determine the spectrum of $T$.\n(d) Show that $\\lim_{n\\to\\infty}\\|T^n\\|=0$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 4,
    "title": "True or false: Banach algebras and compact operators",
    "difficulty": "hard",
    "tags": [
     "functional analysis",
     "Banach algebras",
     "compact operators"
    ],
    "statement": "4. (10 points) State for each of the assertions below whether it is true or false. You do not have to give arguments here! (Recall that $B(X)$ denotes the normed space of all bounded linear operators $T:X\\to X$, if $X$ is a normed space.)\n(a) Every maximal ideal in the commutative Banach algebra $(C[0,1],\\|\\cdot\\|_\\infty)$ (with pointwise multiplication) equals $\\{f\\in C[0,1]:f(p)=0\\}$ for some $p\\in[0,1]$.\n(b) If $X$ is a Banach space and $T:X\\to X$ is compact, then the adjoint $T^*$ of $T$ is also compact.\n(c) For every Banach space $X$ and every compact operator $T:X\\to X$ there exists a sequence of finite rank operators that converges to $T$ in $B(X)$.\n(d) For every compact nonempty subset $\\Sigma$ of $\\mathbb{C}$, there exists a Hilbert space $H$ and a $T\\in B(H)$ such that the spectrum of $T$ equals $\\Sigma$.\n(e) For every Banach algebra $A$ with unit $e$, every element $a\\in A$ with spectral radius equal to $0$ is nilpotent.\n(f) For every Banach algebra $A$ with unit $e$ and $a\\in A$, the map $\\lambda\\mapsto\\sin(\\lambda a)$ is continuous from $\\mathbb{C}$ to $A$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 5,
    "title": "Self-adjoint operators and spectral projections",
    "difficulty": "hard",
    "tags": [
     "functional analysis",
     "Hilbert spaces",
     "self-adjoint operators"
    ],
    "statement": "5. (15 points) Let $H$ be a Hilbert space over $\\mathbb{C}$ and let $T\\in B(H)=\\{S:H\\to H:S\\text{ is linear and bounded}\\}$ be a self-adjoint (=hermitian) operator.\n(a) Show that there exist positive $T_1,T_2\\in B(H)$ such that $T=T_1-T_2$.\n(b) Show that there exists a self-adjoint projection $P\\in B(H)$ such that $TP-2P$ and $2(I-P)-T(I-P)$ are both positive.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "nz-auckland-2006-general-01",
  "legacyId": -900024,
  "title": "Advanced undergraduate equivalent (300-level, NOT honours) — MATHS 362 Advanced Methods in Applied Mathematics 2, University of Auckland, Second Semester 2006",
  "examType": "general",
  "year": 2006,
  "examNumber": 1,
  "durationMinutes": 180,
  "coefficient": null,
  "source": "Official University of Auckland examination paper, MATHS 362, Second Semester 2006, time allowed three hours; partial transcription (selected questions). https://www.math.auckland.ac.nz/mathwiki/images/5/54/MATHS_362_2006_exam.pdf",
  "university": {
   "name": "NZ - University of Auckland",
   "nameAr": "جامعة أوكلاند",
   "slug": "nz-university-of-auckland"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 1,
    "title": "Analytic function from its imaginary part",
    "difficulty": "medium",
    "tags": [
     "complex analysis"
    ],
    "statement": "Show that $v(x,y)=e^x\\sin y$ can be the imaginary part of an analytic function, $f(z)=u+iv$, where $z=x+iy$. Then find $u(x,y)$, and also $f(z)$ explicitly as a function of $z$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 2,
    "title": "Residue evaluation of a real integral",
    "difficulty": "medium",
    "tags": [
     "complex analysis",
     "residues"
    ],
    "statement": "Using complex integration and the residue theorem, evaluate the real integral $$\\int_{-\\infty}^{\\infty}\\frac{2\\,dx}{x^2(x^2+4)^2}.$$",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 3,
    "title": "Extremal of a functional",
    "difficulty": "medium",
    "tags": [
     "calculus of variations"
    ],
    "statement": "Find the extremal of the following functional (you do not need to derive the Euler differential equation) $$J[y]=\\int_0^1\\big[(y')^2+4y^2\\big]\\,dx,\\qquad y(0)=0,\\ y(1)=1.$$",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 4,
    "title": "Green's function",
    "difficulty": "medium",
    "tags": [
     "differential equations",
     "green function"
    ],
    "statement": "(a) Find the Green's function for the boundary value problem $y''-9y=f$ on $[0,1]$, $y(0)=0$, and $y'(1)=0$.\n\n(b) Consider $Ly:=y''+y$ in $(a,b)$. Let $u_1$ and $u_2$ be two solutions to $Ly=0$ which are linearly independent. Define the Wronskian $W(u_1,u_2)$ and show that $W'=0$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "nz-auckland-2006-general-02",
  "legacyId": -900025,
  "title": "Advanced undergraduate equivalent (300-level, NOT honours) — MATHS 315 Mathematical Logic, University of Auckland, Second Semester 2006",
  "examType": "general",
  "year": 2006,
  "examNumber": 2,
  "durationMinutes": 120,
  "coefficient": null,
  "source": "Official University of Auckland examination paper, MATHS 315 Mathematical Logic, Second Semester 2006, time allowed two hours, five questions; partial transcription (selected questions/parts). https://www.math.auckland.ac.nz/mathwiki/images/6/67/MATHS_315_exam2006.pdf",
  "university": {
   "name": "NZ - University of Auckland",
   "nameAr": "جامعة أوكلاند",
   "slug": "nz-university-of-auckland"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 1,
    "title": "Logical equivalence",
    "difficulty": "medium",
    "tags": [
     "propositional logic"
    ],
    "statement": "Use logical laws to show that $((q\\wedge p)\\to r)\\Leftrightarrow(p\\to(q\\to r))$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 2,
    "title": "Ordered pair in ZFC",
    "difficulty": "medium",
    "tags": [
     "set theory",
     "zfc"
    ],
    "statement": "Some axioms of the first-order system ZFC are given on page 8. The ordered pair $\\langle x,y\\rangle$ of $x$ and $y$ is defined by $\\langle x,y\\rangle=\\{\\{x\\},\\{x,y\\}\\}$.\n\n(i) Explain which axioms of ZFC are needed to show that $\\langle x,y\\rangle$ is a set.\n\n(ii) Prove that this definition works, namely, $\\langle x,y\\rangle=\\langle u,v\\rangle$ implies that $x=u$ and $y=v$. (You don't need to give a formal derivation in ZFC.)",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 3,
    "title": "Prenex normal form",
    "difficulty": "medium",
    "tags": [
     "first-order logic"
    ],
    "statement": "Find a predicate form in prenex normal form that is logically equivalent to: $(\\exists y\\,\\forall x\\,(Ax\\vee By)\\to\\forall x\\,\\exists y\\,(Ax\\vee By))$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 4,
    "title": "Quantifier implication",
    "difficulty": "medium",
    "tags": [
     "first-order logic"
    ],
    "statement": "Show that $\\forall x\\,(A\\to B)\\Rightarrow(\\exists x\\,A\\to\\exists x\\,B)$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "pk-gcu-lahore-2025-general-01",
  "legacyId": -900026,
  "title": "Pakistan — GC University Lahore GAT 2025, PhD Mathematics (official sample, Part D subjective, partial)",
  "examType": "general",
  "year": 2025,
  "examNumber": 1,
  "durationMinutes": 150,
  "coefficient": null,
  "source": "Official sample paper (not a past paper): GC University Lahore, Graduate Assessment Test 2025, PhD Mathematics (150 minutes, 100 marks). Partial transcription: subjective questions Q1, Q3, Q4, Q5 and Q8 of Part D (Mathematics) only; MCQs and the remaining subjective questions omitted. https://gcu.edu.pk/Documents/admissions/SamplePapers/PHD/Sample-GCU-GAT-PHD-Mathematics.pdf",
  "university": {
   "name": "PK - GC University Lahore",
   "nameAr": "جامعة جي سي لاهور",
   "slug": "pk-gcu-lahore"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 1,
    "title": "Direction of fastest change",
    "difficulty": "medium",
    "tags": [
     "multivariable calculus",
     "gradient"
    ],
    "statement": "**Q1.** Let $f(x,y)=e^{xy}\\sin(x+y)$, in what direction starting at $\\left(0,\\dfrac{\\pi}{2}\\right)$ is $f$ changing the fastest?",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 2,
    "title": "Connectedness of a subspace",
    "difficulty": "medium",
    "tags": [
     "topology",
     "connectedness"
    ],
    "statement": "**Q3.** Check whether the subspace $\\{(x,y):y=0\\}\\cup\\{(x,y):x>0\\ \\text{and}\\ y=1/x\\}$ of $\\mathbb{R}^2$ is connected or not.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 3,
    "title": "Continuity and uniform continuity",
    "difficulty": "medium",
    "tags": [
     "real analysis",
     "uniform continuity"
    ],
    "statement": "**Q4.** Define $f:\\mathbb{R}\\to\\mathbb{R}$ by $f(x)=x^3$. Show that $f$ is continuous on $\\mathbb{R}$. Is $f$ uniformly continuous on $\\mathbb{R}$?",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 4,
    "title": "Orders in a modular group",
    "difficulty": "medium",
    "tags": [
     "group theory",
     "cyclic groups"
    ],
    "statement": "**Q5.** Let $G=\\{1,2,4,5,7,8\\}$ be the group w.r.t. multiplication $\\bmod 9$. Then compute the order of each element of $G$. Is $G$ a cyclic group? Justify your answer.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 5,
    "title": "Isomorphism check",
    "difficulty": "medium",
    "tags": [
     "group theory",
     "homomorphisms"
    ],
    "statement": "**Q8.** Let $\\mathbb{R}$ be the group of real numbers under addition. Check whether the map $\\pi:\\mathbb{R}\\times\\mathbb{R}\\to\\mathbb{R}$ defined by $\\pi(x,y)=x+y$ is an isomorphism or not?",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "pk-sukkur-iba-2026-general-01",
  "legacyId": -900027,
  "title": "Pakistan — Sukkur IBA Sample Paper PhD Mathematics Spring-2026 (partial)",
  "examType": "general",
  "year": 2026,
  "examNumber": 1,
  "durationMinutes": 120,
  "coefficient": null,
  "source": "Official sample paper (not a past paper): Sukkur IBA Testing Service, Sample Paper PhD (Mathematics) Program, Spring-2026 (100 questions, 120 minutes). Partial transcription: subjective (mathematics) sample questions 1 and 4 only, the two fully legible ones in the published PDF. https://apps.iba-suk.edu.pk/dashboard-admission-sts-hr/down/admission_documents/20250816082748480.pdf",
  "university": {
   "name": "PK - Sukkur IBA University",
   "nameAr": "جامعة سوكور آي بي إيه",
   "slug": "pk-sukkur-iba"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 1,
    "title": "Irrotational vector field",
    "difficulty": "easy",
    "tags": [
     "vector calculus",
     "curl"
    ],
    "statement": "**1.** If $\\mathbf{F}$ be a vector field then which of the following represents that $\\mathbf{F}$ is irrotational?\n\nA. $\\nabla\\cdot\\mathbf{F}=0$  B. $\\nabla\\cdot\\mathbf{F}>0$  C. $\\nabla\\times\\mathbf{F}=0$  D. $\\nabla\\times\\mathbf{F}>0$",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 2,
    "title": "Analytic functions",
    "difficulty": "easy",
    "tags": [
     "complex analysis",
     "Cauchy-Riemann equations"
    ],
    "statement": "**4.** In theory of Complex analysis an analytic function must satisfy:\n\nA. Laplace equation  B. Heat equation  C. Cauchy-Riemann equations  D. Wave equation",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "pl-warsaw-2025-general-01",
  "legacyId": -900028,
  "title": "Warszawska Szkoła Doktorska Matematyki i Informatyki — Egzamin kwalifikacyjny, 18 czerwca 2025 (partial: Zadania 4, 5, 7 of 16)",
  "examType": "general",
  "year": 2025,
  "examNumber": 1,
  "durationMinutes": 180,
  "coefficient": null,
  "source": "Official qualifying-exam paper (partial transcription: problems 4, 5 and 7 of 16; candidates choose any 4), University of Warsaw / MIMUW. https://www.mimuw.edu.pl/media/uploads/cms-files/cms-file-2025.pdf",
  "university": {
   "name": "PL - Uniwersytet Warszawski",
   "nameAr": "جامعة وارسو",
   "slug": "pl-uniwersytet-warszawski"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 4,
    "title": "Geometria i algebra liniowa",
    "difficulty": "hard",
    "tags": [
     "linear algebra",
     "isometry",
     "eigenvalues"
    ],
    "statement": "Niech $A\\in M_{n\\times m}(\\mathbb{R})$ będzie macierzą wymiaru $n\\times m$ (niekoniecznie kwadratową) o współczynnikach rzeczywistych.\n\n(a) Określić dla jakich macierzy $A$ macierz $B_A=A^{T}A\\in M_{m\\times m}(\\mathbb{R})$ jest macierzą iloczynu skalarnego. Czy istnieją pary liczb $(n,m)\\in\\mathbb{N}\\times\\mathbb{N}$ takie, że dla dowolnej niezerowej macierzy $A$ macierz $B_A$ jest macierzą iloczynu skalarnego?\n\n(b) Niech $f:\\mathbb{R}^n\\to\\mathbb{R}^n$ będzie izometrią. Jakie liczby zespolone mogą być wartościami własnymi $f$?\n\n(c) Niech $f_\\sigma:\\mathbb{R}^4\\to\\mathbb{R}^4$ będzie izometrią zadaną macierzą permutacji dla dowolnej permutacji $\\sigma\\in S_4$ czterech elementów. Wyznaczyć wartości własne $f_\\sigma$ oraz postać Jordana endomorfizmu $f_\\sigma:\\mathbb{C}^4\\to\\mathbb{C}^4$, czyli endomorfizmu o powyższej macierzy rozpatrywanej po rozszerzeniu ciała do ciała liczb zespolonych.\n\n(d) Niech $V$ będzie $n$-wymiarową przestrzenią euklidesową (czyli przestrzenią liniową z wybranym iloczynem skalarnym). Udowodnić, że dla dowolnego $k\\in\\{1,\\dots,n\\}$ rzut prostopadły nie zwiększa $k$-wymiarowej objętości. Zacząć od $k=1$. Udowodnić, że moduł wyznacznika macierzy kwadratowej o kolumnach długości co najwyżej $1$ wynosi co najwyżej $1$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 5,
    "title": "Algebra",
    "difficulty": "hard",
    "tags": [
     "group theory",
     "rings",
     "homomorphisms"
    ],
    "statement": "Niech $D_5$ będzie grupą izomorfizmów pięciokąta foremnego, zaś $A_5$ grupą parzystych permutacji pięciu elementów.\n\n(a) Znaleźć wszystkie homomorfizmy $h:D_5\\times\\mathbb{Z}_2\\to A_5$ oraz $g:A_5\\to D_5$.\n\n(b) Niech $\\mathbb{Z}[i]$ będzie pierścieniem liczb Gaussa, czyli $\\mathbb{Z}[i]=\\{x+iy:x,y\\in\\mathbb{Z}\\}\\subset\\mathbb{C}$ z działaniami odziedziczonymi z ciała liczb zespolonych. Udowodnić, że $\\mathbb{Z}[i]/(3+i)$ jest izomorficzny z $\\mathbb{Z}_m$ dla pewnego $m\\in\\mathbb{N}$ oraz znaleźć liczbę $m$.\n\n(c) Znaleźć wszystkie homomorfizmy pierścieni z jedynką $\\mathbb{Z}[x]/(x^2)\\to\\mathbb{Z}_{24}$ oraz $\\mathbb{Z}[x,x^{-1}]\\to\\mathbb{Z}_{24}$.\n\n(d) Udowodnić, że skończona dziedzina (czyli pierścień o skończonej liczbie elementów bez dzielników zera) jest ciałem. Znaleźć wszystkie ideały pierwsze w pierścieniu $\\mathbb{Z}_{2025}[x]/(x^{45})$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 7,
    "title": "Równania różniczkowe zwyczajne",
    "difficulty": "hard",
    "tags": [
     "ordinary differential equations",
     "Lipschitz",
     "stability"
    ],
    "statement": "Rozważmy odwzorowanie $f:\\mathbb{R}\\to\\mathbb{R}$ dane wzorem\n\n$$f(x)=\\begin{cases}x\\ln\\left(1+\\dfrac{1}{|x|}\\right) & \\text{dla }x\\ne 0,\\\\ 0 & \\text{dla }x=0.\\end{cases}$$\n\n(a) Sprawdzić czy $f$ spełnia lokalny warunek Lipschitza w otoczeniu $x=0$.\n\n(b) Znaleźć wszystkie rozwiązania zagadnienia początkowego $x'(t)=f(x(t))$, $x(0)=0$.\n\n(c) Wykazać, że dla dowolnego $\\varepsilon>0$ istnieje dokładnie jedno rozwiązanie w przód $x_\\varepsilon:[0,+\\infty)\\to\\mathbb{R}$ zagadnienia $x'(t)=f(x(t))$, $x(0)=\\varepsilon$, określone na całej półprostej $[0,+\\infty)$. Wykazać ponadto, że $\\lim_{t\\to+\\infty}x_\\varepsilon(t)=+\\infty$.\n\n(d) Zbadać stabilność położenia równowagi $(x_0,y_0)=(0,0)$ układu $x'(t)=f(y(t))$, $y'(t)=f(x(t))$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "pl-warsaw-2021-general-01",
  "legacyId": -900029,
  "title": "Warszawska Szkoła Doktorska Matematyki i Informatyki — Egzamin wstępny, 12 lipca 2021 (partial: Zadania 3, 5, 6 of 16)",
  "examType": "general",
  "year": 2021,
  "examNumber": 1,
  "durationMinutes": null,
  "coefficient": null,
  "source": "Official doctoral entrance-exam paper (partial transcription: problems 3, 5 and 6 of 16; candidates choose any 4), University of Warsaw doctoral schools. https://szkolydoktorskie.uw.edu.pl/wp-content/uploads/2022/04/egzamin_2021_matematyka-i-informatyka.pdf",
  "university": {
   "name": "PL - Uniwersytet Warszawski",
   "nameAr": "جامعة وارسو",
   "slug": "pl-uniwersytet-warszawski"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 3,
    "title": "Algebra",
    "difficulty": "hard",
    "tags": [
     "rings",
     "quotient ring",
     "finite fields"
    ],
    "statement": "Niech $\\mathbb{R}$ oznacza ciało liczb rzeczywistych oraz niech $I=(x^2+x+1)$ będzie ideałem pierścienia wielomianów $\\mathbb{R}[x]$.\n\n(i) Uzasadnić, że pierścień ilorazowy $\\mathbb{R}[x]/I$ jest ciałem.\n\n(ii) Przedstawić element $(x^4+x^3-2x+1)+I$ w postaci $a+bx+I$, $a,b\\in\\mathbb{R}$. Znaleźć odwrotność tego elementu.\n\n(iii) Czy pierścień $\\mathbb{Z}_7[x]/(x^2+x+1)$ jest ciałem?\n\n(iv) Jeśli odpowiedź w (iii) jest negatywna, to wskazać dowolną liczbę pierwszą $p$ (o ile taka istnieje), dla której pierścień $\\mathbb{Z}_p[x]/(x^2+x+1)$ jest ciałem.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 5,
    "title": "Topologia",
    "difficulty": "hard",
    "tags": [
     "topology",
     "compactness",
     "quotient space"
    ],
    "statement": "Niech $X$ i $Y$ będą topologicznymi przestrzeniami Hausdorffa.\n\n(i) Niech $A\\subset Y$ będzie podzbiorem zwartym. Wykazać, że przestrzeń ilorazowa $Y/A$ jest przestrzenią Hausdorffa.\n\n(ii) Załóżmy, że przestrzenie $X$ i $Y$ są zwarte, $x_0\\in X$, zaś $A\\subset Y$ jest niepustym podzbiorem domkniętym. Wykazać, że jeśli podprzestrzenie $X\\setminus\\{x_0\\}$ i $Y\\setminus A$ są homeomorficzne, to przestrzeń $X$ jest homeomorficzna z przestrzenią ilorazową $Y/A$.\n\n(iii) Wskazać kontrprzykład do powyższego stwierdzenia z odrzuconym założeniem o zwartości $X$ bądź $Y$.\n\n(iv) Niech $D^2$ będzie jednostkowym dyskiem w $\\mathbb{R}^2$, a $S^1$ jego brzegiem. Udowodnić, że przestrzeń ilorazowa $D^2/S^1$ jest homeomorficzna ze sferą $S^2$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 6,
    "title": "Prawdopodobieństwo",
    "difficulty": "hard",
    "tags": [
     "probability",
     "conditional probability",
     "normal distribution"
    ],
    "statement": "(i) Rzucamy $3$ razy symetryczną monetą. Wiemy, że wypadła nieparzysta liczba orłów. Jaka jest szansa, że wypadły $3$ orły?\n\n(ii) Rzucamy $n$ razy symetryczną monetą. Jaka jest najmniejsza liczba rzutów $n$, tak, aby szansa, że wypadł orzeł przynajmniej jeden raz była większa niż $0{,}999$?\n\n(iii) Losujemy punkty płaszczyzny. Wylosowany punkt jest zmienną losową o dwuwymiarowym rozkładzie normalnym o wektorze wartości oczekiwanej równym $(0,0)$ oraz macierzy kowariancji $\\Sigma=\\mathrm{Diag}(1,1)$. Wyznaczyć gęstość zmiennej losowej oraz obliczyć średnią odległość wylosowanego punktu od początku układu współrzędnych.\n\n(iv) Niech $(X,Y)$ będzie zmienną losową o rozkładzie jednostajnym na $\\Omega:=\\{(x,y):0\\le x\\le y\\le 1\\}$. Wyznaczyć gęstość rozkładu warunkowego $X$ pod warunkiem $Y=y$. Obliczyć warunkową wartość oczekiwaną $X$ pod warunkiem $Y=y$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "pl-jagiellonian-2010-general-01",
  "legacyId": -900030,
  "title": "Egzamin wstępny na Studia Doktoranckie z Matematyki na UJ, 6 września 2010 (partial: Zadania 1, 4, 6, 8, 12)",
  "examType": "general",
  "year": 2010,
  "examNumber": 1,
  "durationMinutes": 180,
  "coefficient": null,
  "source": "Official doctoral entrance-exam paper (partial transcription: 5 of the listed problems; candidates solve five), Institute of Mathematics, Jagiellonian University. https://im.uj.edu.pl/documents/65632/07c5e023-8505-4255-8c76-b7053c1c0382",
  "university": {
   "name": "PL - Uniwersytet Jagielloński",
   "nameAr": "جامعة ياغيلونيا",
   "slug": "pl-uniwersytet-jagiellonski"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 1,
    "title": "Funkcje holomorficzne",
    "difficulty": "hard",
    "tags": [
     "complex analysis",
     "holomorphic functions"
    ],
    "statement": "Znaleźć wszystkie funkcje holomorficzne $f:\\mathbb{C}\\to\\mathbb{C}$ takie, że $f(1-f(z))=f(z)$, $z\\in\\mathbb{C}$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 4,
    "title": "Sztabki namagnesowane",
    "difficulty": "hard",
    "tags": [
     "probability",
     "expectation",
     "variance"
    ],
    "statement": "Ustawiamy $101$ namagnesowanych sztabek żelaza jedna bezpośrednio za drugą w rzędzie orientując je niezależnie i całkowicie losowo. Jednakowe bieguny magnesów odpychają się, a przeciwne przyciągają powodując łączenie się sztabek w bloki. Obliczyć wartość oczekiwaną i wariancję liczby bloków.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 6,
    "title": "Funkcja ciągła i momenty",
    "difficulty": "hard",
    "tags": [
     "analysis",
     "moments",
     "Weierstrass approximation"
    ],
    "statement": "Niech $f$ będzie ciągłą funkcją rzeczywistą określoną na przedziale $[a,b]\\subset\\mathbb{R}$, gdzie $a<b$, taką, że $\\int_a^b f(x)x^n\\,dx=0$ dla $n=0,1,\\dots$. Pokazać, że $f(x)=0$, $x\\in[a,b]$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 8,
    "title": "Macierze całkowite",
    "difficulty": "hard",
    "tags": [
     "linear algebra",
     "integer matrices"
    ],
    "statement": "Dla jakich $n\\in\\mathbb{N}$ istnieje macierz $A\\in\\mathrm{Mat}_{2\\times2}(\\mathbb{Z})$ taka, że $A^n=I_2$, ale $A\\ne I_2$ ($\\mathrm{Mat}_{2\\times2}(\\mathbb{Z})$ oznacza zbiór macierzy kwadratowych $2\\times2$ o wyrazach całkowitych, a $I_2$ oznacza dwuwymiarową macierz jednostkową)?",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 12,
    "title": "Równanie funkcyjne różniczkowe",
    "difficulty": "hard",
    "tags": [
     "differential equations",
     "functional equation"
    ],
    "statement": "Znaleźć wszystkie funkcje $f:\\mathbb{R}\\to\\mathbb{R}$ klasy $C^2$ takie, że $f'(x)=f(-x)$, $x\\in\\mathbb{R}$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "pt-ist-lisboa-2012-general-01",
  "legacyId": -900031,
  "title": "Instituto Superior Técnico — Test 1 of Functional Analysis, 16 April 2012, degrees LMAC/MMA (Problems 1, 3 and 4 of 4; part of the paper)",
  "examType": "general",
  "year": 2012,
  "examNumber": 1,
  "durationMinutes": 90,
  "coefficient": null,
  "source": "Instituto Superior Técnico, Department of Mathematics, Test 1 of Functional Analysis, 16 April 2012, duration 90 minutes, degrees LMAC, MMA, published on official math.tecnico.ulisboa.pt professor page. Subset: Problems 1, 3, 4. https://www.math.tecnico.ulisboa.pt/~ppinto/AF/T1.pdf",
  "university": {
   "name": "PT - Instituto Superior Técnico, Universidade de Lisboa",
   "nameAr": "المعهد العالي التقني، جامعة لشبونة",
   "slug": "pt-instituto-superior-tecnico-lisboa"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 1,
    "title": "Two metrics on $\\mathbb{R}$",
    "difficulty": "medium",
    "tags": [
     "functional analysis",
     "metric spaces",
     "completeness"
    ],
    "statement": "1) Let $(\\mathbb{R},d_1)$ and $(\\mathbb{R},d_2)$ be the metric spaces where $d_1(x,y)=|x-y|$, $d_2(x,y)=|\\psi(x)-\\psi(y)|$, and $\\psi:\\mathbb{R}\\to\\mathopen{]}-1,1\\mathclose{[}$ is given by $\\psi(x)=\\dfrac{x}{1+|x|}$, whose inverse is $\\psi^{-1}(y)=\\dfrac{y}{1-|y|}$.\na) Prove that $x_n\\xrightarrow{d_1}x\\iff x_n\\xrightarrow{d_2}x$.\nb) Prove that $(\\mathbb{R},d_2)$ is not a complete metric space. (Hint: consider the sequence $x_n=n$.)\nc) Can $d_2$ arise from a norm? i.e. is there a norm $\\|\\cdot\\|$ such that $d_2(x,y)=\\|x-y\\|$, for all $x,y\\in\\mathbb{R}$?",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 3,
    "title": "Distance to the closed unit ball in $\\mathbb{R}^2$",
    "difficulty": "medium",
    "tags": [
     "functional analysis",
     "normed spaces"
    ],
    "statement": "3) In $\\mathbb{R}^2$ with the norm $\\|(x,y)\\|_\\infty=\\max\\{|x|,|y|\\}$ let $M$ be the closed unit ball, $x_0=(2,0)$ and the distance $d:=d(x_0,M)$ between $x_0$ and $M$.\na) Prove that $d=1$.\nb) Is there a unique $y_0\\in M$ such that $\\|x_0-y_0\\|_\\infty=d$?",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 4,
    "title": "Hahn–Banach extension in $\\mathbb{R}^2$",
    "difficulty": "medium",
    "tags": [
     "functional analysis",
     "Hahn-Banach"
    ],
    "statement": "4) Let $Y=\\{(x,y)\\in\\mathbb{R}^2:x=0\\}$ be a linear subspace of the normed space $(\\mathbb{R}^2,\\|\\cdot\\|_1)$ where $\\|(x,y)\\|_1=|x|+|y|$. For every $(a,b)\\in\\mathbb{R}^2$ consider the linear functionals $\\tilde{f}:\\mathbb{R}^2\\to\\mathbb{R}$ and $f:Y\\to\\mathbb{R}$ given by $\\tilde{f}(x,y)=ax+by$, $f(x,y)=2y$.\na) Prove that $\\|\\tilde{f}\\|=\\max\\{|a|,|b|\\}$ and $\\|f\\|=2$.\nb) Check if there is only one Hahn–Banach extension $\\tilde{f}$ of $f$ to $\\mathbb{R}^2$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "pt-ist-lisboa-2003-general-01",
  "legacyId": -900032,
  "title": "Instituto Superior Técnico — Análise Matemática I, 2º Exame 29 de Janeiro de 2003 (Problemas 2, 5, 6 e 7; parte do exame; nível de licenciatura)",
  "examType": "general",
  "year": 2003,
  "examNumber": 2,
  "durationMinutes": 180,
  "coefficient": null,
  "source": "Instituto Superior Técnico, Análise Matemática I, 2º Exame - 29 de Janeiro de 2003, LEBM, LEFT e LMAC, duração 3 horas, published on official math.tecnico.ulisboa.pt professor page. Bachelor-level exam, labeled as such. Subset: Problems 2, 5, 6, 7. https://www.math.tecnico.ulisboa.pt/~pgirao/ami/e2_amI_0203.pdf",
  "university": {
   "name": "PT - Instituto Superior Técnico, Universidade de Lisboa",
   "nameAr": "المعهد العالي التقني، جامعة لشبونة",
   "slug": "pt-instituto-superior-tecnico-lisboa"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 2,
    "title": "Série de potências",
    "difficulty": "medium",
    "tags": [
     "real analysis",
     "power series"
    ],
    "statement": "2. Considere a série de potências $\\displaystyle\\sum_{n=2}^{\\infty}\\dfrac{3^n}{n(n+1)}x^n$.\na) Calcule o seu raio de convergência. (1)\nb) Analise o seu comportamento nos extremos do intervalo de convergência. (1)\nc) Calcule a sua soma no extremo superior do intervalo de convergência. (0.5)",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 5,
    "title": "Sucessão definida por recorrência",
    "difficulty": "medium",
    "tags": [
     "real analysis",
     "sequences"
    ],
    "statement": "5. Seja $(x_n)$ a sucessão definida por recorrência por $x_1=2+10^{-9}$,\n$$x_{n+1}=\\begin{cases}\\sqrt{5x_n-6},&\\text{se }x_n\\ge\\dfrac65,\\\\0,&\\text{se }x_n<\\dfrac65.\\end{cases}$$\na) Prove, por indução, que $x_n>2$, para todo o $n\\in\\mathbb{N}_1$. (1.5)\nb) Analise a monotonia da sucessão. (2)\nc) Analise a convergência da sucessão e, no caso de convergência, calcule o seu limite. (1.5)\nd) A resposta às alíneas anteriores seria diferente se $x_1=2+10^{9}$? Justifique. (1)",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 6,
    "title": "Subsucessão convergente",
    "difficulty": "medium",
    "tags": [
     "real analysis",
     "sequences"
    ],
    "statement": "6. Seja $(x_n)$ uma sucessão tal que $|x_n|^2\\le65|x_n|+99$. Prove que $(x_n)$ tem uma subsucessão convergente. (1.5)",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 7,
    "title": "Função diferenciável com derivada a tender para zero",
    "difficulty": "medium",
    "tags": [
     "real analysis",
     "differentiability"
    ],
    "statement": "7. Seja $f:\\mathbb{R}\\to\\mathbb{R}$ diferenciável tal que $\\lim_{x\\to+\\infty}f'(x)=0$.\na) Mostre que $\\lim_{x\\to+\\infty}[f(x+2)-f(x)]=0$. (1)\nb) Será que se pode garantir $\\lim_{x\\to+\\infty}[f(x^2)-f(x)]=0$? Justifique. (1)",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "ro-ubb-cluj-general-01",
  "legacyId": -900033,
  "title": "Admitere la Doctorat, Domeniul Matematică — Tematica de Algebră (tematica oficială, partial)",
  "examType": "general",
  "year": 2026,
  "examNumber": 1,
  "durationMinutes": null,
  "coefficient": null,
  "source": "Official doctoral-admission criteria and topic list (tematica) for the written examination, Faculty of Mathematics and Computer Science, Babeș-Bolyai University, Cluj-Napoca. No past written papers were found; these are the published examination topics, transcribed partially. https://www.cs.ubbcluj.ro/admitere/nivel-doctorat/criterii-tematica-matematica/ (Undated official document, retrieved December 2026; year shown is retrieval year.)",
  "university": {
   "name": "RO - Universitatea Babeș-Bolyai",
   "nameAr": "جامعة بابيش-بولياي",
   "slug": "ro-universitatea-babes-bolyai"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 1,
    "title": "Tematica de Algebră",
    "difficulty": "medium",
    "tags": [
     "doctoral admission topics (tematica)"
    ],
    "statement": "Grupuri, subgrupuri, omomorfisme. Teorema lui Lagrange. Subgrupuri normale, grupuri cât. Produse directe și semidirecte de grupuri;",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 2,
    "title": "Tematica de Algebră",
    "difficulty": "medium",
    "tags": [
     "doctoral admission topics (tematica)"
    ],
    "statement": "Inele, subinele, omomorfisme. Inele de polinoame. Inele de matrice. Ideale, inele cât. Corpuri prime;",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 3,
    "title": "Tematica de Algebră",
    "difficulty": "medium",
    "tags": [
     "doctoral admission topics (tematica)"
    ],
    "statement": "Inele de fracţii. Corpul fracţiilor unui domeniu de integritate. Construcţia inelului $\\mathbb{Z}$ a numerelor întregi şi a corpului $\\mathbb{Q}$ a numerelor raţionale;",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 4,
    "title": "Tematica de Algebră",
    "difficulty": "medium",
    "tags": [
     "doctoral admission topics (tematica)"
    ],
    "statement": "Divizibilitatea în semigrupuri şi inele. Inele factoriale, principale, euclidiene. Congruențe, inelul claselor de resturi modulo $n$. Aritmetica în inele de polinoame. Ideale prime şi maximale în inele comutative;",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 5,
    "title": "Tematica de Algebră",
    "difficulty": "medium",
    "tags": [
     "doctoral admission topics (tematica)"
    ],
    "statement": "$G$-mulţimi. $p$-grupuri şi teoremele lui Sylow;",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 6,
    "title": "Tematica de Algebră",
    "difficulty": "medium",
    "tags": [
     "doctoral admission topics (tematica)"
    ],
    "statement": "Subgrupuri caracteristice şi deplin invariante. Centrul unui grup. Subgrupul derivat. Grupuri nilpotente. Grupuri resolubile;",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "ro-ubb-cluj-general-02",
  "legacyId": -900034,
  "title": "Admitere la Doctorat, Domeniul Matematică — Tematica de Analiză Complexă (tematica oficială, partial)",
  "examType": "general",
  "year": 2026,
  "examNumber": 2,
  "durationMinutes": null,
  "coefficient": null,
  "source": "Official doctoral-admission criteria and topic list (tematica) for the written examination, Faculty of Mathematics and Computer Science, Babeș-Bolyai University, Cluj-Napoca. No past written papers were found; these are the published examination topics, transcribed partially. https://www.cs.ubbcluj.ro/admitere/nivel-doctorat/criterii-tematica-matematica/ (Undated official document, retrieved December 2026; year shown is retrieval year.)",
  "university": {
   "name": "RO - Universitatea Babeș-Bolyai",
   "nameAr": "جامعة بابيش-بولياي",
   "slug": "ro-universitatea-babes-bolyai"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 1,
    "title": "Tematica de Analiză Complexă",
    "difficulty": "medium",
    "tags": [
     "doctoral admission topics (tematica)"
    ],
    "statement": "Integrala complexă. Teorema fundamentală a lui Cauchy. Formulele lui Cauchy. Aplicaţii.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 2,
    "title": "Tematica de Analiză Complexă",
    "difficulty": "medium",
    "tags": [
     "doctoral admission topics (tematica)"
    ],
    "statement": "Puncte singulare isolate. Teorema reziduurilor. Aplicaţii.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 3,
    "title": "Tematica de Analiză Complexă",
    "difficulty": "medium",
    "tags": [
     "doctoral admission topics (tematica)"
    ],
    "statement": "Funcţii meromorfe. Studiul zerourilor şi polilor funcţiilor meromorfe folosind teoria reziduurilor. Teorema lui Cauchy relativă la zerourile şi polii funcţiilor meromorfe. Aplicaţii.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 4,
    "title": "Tematica de Analiză Complexă",
    "difficulty": "medium",
    "tags": [
     "doctoral admission topics (tematica)"
    ],
    "statement": "Funcţii univalente. Rezultate generale. Clasa $S$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 5,
    "title": "Tematica de Analiză Complexă",
    "difficulty": "medium",
    "tags": [
     "doctoral admission topics (tematica)"
    ],
    "statement": "Reprezentarea conformă în planul complex. Teorema lui Riemann. Automorfismele conforme ale discului unitate, semiplanului superior, planului complex $\\mathbb{C}$. Exemple şi aplicaţii.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 6,
    "title": "Tematica de Analiză Complexă",
    "difficulty": "medium",
    "tags": [
     "doctoral admission topics (tematica)"
    ],
    "statement": "Funcţii armonice, funcţii subarmonice şi olomorfie în planul complex.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "ro-ubb-cluj-general-03",
  "legacyId": -900035,
  "title": "Admitere la Doctorat, Domeniul Matematică — Tematica Probabilităţi şi modele stochastice (tematica oficială, partial)",
  "examType": "general",
  "year": 2026,
  "examNumber": 3,
  "durationMinutes": null,
  "coefficient": null,
  "source": "Official doctoral-admission criteria and topic list (tematica) for the written examination, Faculty of Mathematics and Computer Science, Babeș-Bolyai University, Cluj-Napoca. No past written papers were found; these are the published examination topics, transcribed partially. https://www.cs.ubbcluj.ro/admitere/nivel-doctorat/criterii-tematica-matematica/ (Undated official document, retrieved December 2026; year shown is retrieval year.)",
  "university": {
   "name": "RO - Universitatea Babeș-Bolyai",
   "nameAr": "جامعة بابيش-بولياي",
   "slug": "ro-universitatea-babes-bolyai"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 1,
    "title": "Tematica Probabilităţi şi modele stochastice",
    "difficulty": "medium",
    "tags": [
     "doctoral admission topics (tematica)"
    ],
    "statement": "Funcţia de repartiţie, funcţia densitate de probabilitate, funcţia caracteristică a unei variabile aleatoare, respectiv a unui vector aleator;",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 2,
    "title": "Tematica Probabilităţi şi modele stochastice",
    "difficulty": "medium",
    "tags": [
     "doctoral admission topics (tematica)"
    ],
    "statement": "Distribuţia normală $n$-dimensională;",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 3,
    "title": "Tematica Probabilităţi şi modele stochastice",
    "difficulty": "medium",
    "tags": [
     "doctoral admission topics (tematica)"
    ],
    "statement": "Variabile aleatoare independente;",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 4,
    "title": "Tematica Probabilităţi şi modele stochastice",
    "difficulty": "medium",
    "tags": [
     "doctoral admission topics (tematica)"
    ],
    "statement": "Inegalitatea lui Chebyshev, inegalitatea lui Jensen pentru variabile aleatoare;",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 5,
    "title": "Tematica Probabilităţi şi modele stochastice",
    "difficulty": "medium",
    "tags": [
     "doctoral admission topics (tematica)"
    ],
    "statement": "Convergenţa aproape sigură, convergenţa în probabilitate, convergenţa în repartiţie a unui şir de variabile aleatoare;",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 6,
    "title": "Tematica Probabilităţi şi modele stochastice",
    "difficulty": "medium",
    "tags": [
     "doctoral admission topics (tematica)"
    ],
    "statement": "Legea slabă a numerelor mari; legea tare a numerelor mari;",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "ru-nosu-2022-general-01",
  "legacyId": -900036,
  "title": "Entrance examination to аспирантура (oral theoretical questions) — specialty 1.1.5, North Ossetian State University 2022",
  "examType": "general",
  "year": 2022,
  "examNumber": 1,
  "durationMinutes": null,
  "coefficient": null,
  "source": "Official programme of entrance examinations for аспирантура, scientific specialty 1.1.5 'Mathematical logic, algebra, number theory and discrete mathematics', North Ossetian State University named after K. L. Khetagurov, Vladikavkaz 2022; theoretical questions from the published question list and demonstration ticket (partial subset). Russian original with English translation labelled as translation. https://media.nosu.ru/2022/05/programma-vi-matematicheskaja-logika-algebra-teorija-chisel.pdf",
  "university": {
   "name": "RU - North Ossetian State University (Северо-Осетинский государственный университет)",
   "nameAr": "جامعة أوسيتيا الشمالية الحكومية",
   "slug": "ru-north-ossetian-state-university"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 1,
    "title": "Uniform continuity. Cantor's theorem",
    "difficulty": "medium",
    "tags": [
     "analysis",
     "uniform continuity"
    ],
    "statement": "Равномерная непрерывность. Теорема Кантора.\n\n*[English translation] Uniform continuity. Cantor's theorem.*",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 2,
    "title": "Differentiability of a function of several variables",
    "difficulty": "medium",
    "tags": [
     "analysis",
     "differentiability"
    ],
    "statement": "Вещественная функция нескольких переменных. Дифференцируемость функции в точке, дифференциал и частные производные, их геометрический смысл. Достаточные условия дифференцируемости.\n\n*[English translation] A real function of several variables. Differentiability of a function at a point, the differential and partial derivatives, their geometric meaning. Sufficient conditions for differentiability.*",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 3,
    "title": "Orthogonal transformations",
    "difficulty": "medium",
    "tags": [
     "linear algebra",
     "euclidean space"
    ],
    "statement": "Ортогональные преобразования евклидова пространства. Ортогональные матрицы и их свойства.\n\n*[English translation] Orthogonal transformations of a Euclidean space. Orthogonal matrices and their properties.*",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 4,
    "title": "Kronecker–Capelli criterion",
    "difficulty": "medium",
    "tags": [
     "linear algebra",
     "linear systems"
    ],
    "statement": "Критерий совместности линейной системы (теорема Кронекера-Капелли). Общее решение системы линейных алгебраических уравнений.\n\n*[English translation] Criterion for consistency of a linear system (the Kronecker–Capelli theorem). The general solution of a system of linear algebraic equations.*",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "ru-mgpu-2025-general-01",
  "legacyId": -900037,
  "title": "Candidate examination кандидатский экзамен (oral theoretical questions) — specialty 1.1.5, Moscow City Pedagogical University 2025",
  "examType": "general",
  "year": 2025,
  "examNumber": 1,
  "durationMinutes": null,
  "coefficient": null,
  "source": "Official programme of the candidate examination (программа кандидатского экзамена) in scientific specialty 1.1.5 'Mathematical logic, algebra, number theory and discrete mathematics', Moscow City Pedagogical University, approved 2025; the exam is held orally by tickets (two theoretical questions plus a dissertation-topic question). Sample theoretical questions transcribed (partial subset), Russian original with English translation labelled as translation. https://www.mgpu.ru/wp-content/uploads/2025/10/1.1.5-Matematicheskaya-logika-algebra-teoriya-chisel.pdf",
  "university": {
   "name": "RU - Moscow City Pedagogical University (Московский городской педагогический университет)",
   "nameAr": "جامعة موسكو التربوية الحكومية",
   "slug": "ru-moscow-city-pedagogical-university"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 1,
    "title": "Sylow theorems",
    "difficulty": "hard",
    "tags": [
     "group theory"
    ],
    "statement": "Теоремы Силова.\n\n*[English translation] The Sylow theorems.*",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 2,
    "title": "Simplicity of the alternating group",
    "difficulty": "hard",
    "tags": [
     "group theory"
    ],
    "statement": "Простота знакопеременной группы $A_n$, $n\\ge 5$.\n\n*[English translation] Simplicity of the alternating group $A_n$, $n\\ge 5$.*",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 3,
    "title": "Main theorem of Galois theory",
    "difficulty": "hard",
    "tags": [
     "galois theory",
     "fields"
    ],
    "statement": "Основная теорема теории Галуа.\n\n*[English translation] The fundamental theorem of Galois theory.*",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 4,
    "title": "Malcev compactness theorem",
    "difficulty": "hard",
    "tags": [
     "mathematical logic"
    ],
    "statement": "Теорема Мальцева о компактности.\n\n*[English translation] Malcev's compactness theorem.*",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 5,
    "title": "Stone theorem on Boolean algebras",
    "difficulty": "hard",
    "tags": [
     "boolean algebras",
     "lattices"
    ],
    "statement": "Теорема Стоуна о булевых алгебрах.\n\n*[English translation] Stone's theorem on Boolean algebras.*",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 6,
    "title": "Quadratic reciprocity law",
    "difficulty": "hard",
    "tags": [
     "number theory"
    ],
    "statement": "Квадратичный закон взаимности.\n\n*[English translation] The quadratic reciprocity law.*",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "ua-lugansk-general-01",
  "legacyId": -900038,
  "title": "Питання вступного іспиту до аспірантури, спеціальність 111 Математика, спеціалізація 01.01.06 — алгебра та теорія чисел (partial)",
  "examType": "general",
  "year": 2026,
  "examNumber": 1,
  "durationMinutes": null,
  "coefficient": null,
  "source": "Official list of entrance-examination questions for postgraduate (aspirantura) study, specialty 111 Mathematics, specialization 01.01.06 algebra and number theory, Luhansk Taras Shevchenko National University (undated document). Partial transcription: 6 of 42 questions. https://luguniv.edu.ua/wp-content/uploads/2015/07/asp_matem.pdf (Undated official document, retrieved December 2026; year shown is retrieval year.)",
  "university": {
   "name": "UA - Луганський національний університет імені Тараса Шевченка",
   "nameAr": "جامعة لوهانسك الوطنية باسم تاراس شيفتشينكو",
   "slug": "ua-luhansk-national-university"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 3,
    "title": "Закон інерції квадратичних форм",
    "difficulty": "medium",
    "tags": [
     "quadratic forms"
    ],
    "statement": "Закон інерції квадратичних форм.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 6,
    "title": "Фактор-групи та гомоморфізми",
    "difficulty": "medium",
    "tags": [
     "group theory"
    ],
    "statement": "Фактор-групи та гомоморфізми.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 9,
    "title": "Порівняння в теорії чисел",
    "difficulty": "medium",
    "tags": [
     "number theory"
    ],
    "statement": "Порівняння в теорії чисел та їх властивості. Повна система лишків.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 15,
    "title": "Інваріантні простори",
    "difficulty": "medium",
    "tags": [
     "linear algebra"
    ],
    "statement": "Інваріантні простори. Характеристичні рівняння.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 21,
    "title": "Теореми Ейлера та Ферма",
    "difficulty": "medium",
    "tags": [
     "number theory"
    ],
    "statement": "Теореми Ейлера та Ферма.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 42,
    "title": "Зведення квадратичної форми до канонічного вигляду",
    "difficulty": "medium",
    "tags": [
     "quadratic forms"
    ],
    "statement": "Зведення квадратичної форми до канонічного вигляду.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "ua-tntu-2024-general-01",
  "legacyId": -900039,
  "title": "Вступний іспит до аспірантури, спеціальність 113 Прикладна математика — теорія ймовірностей та математична статистика (теми, partial)",
  "examType": "general",
  "year": 2024,
  "examNumber": 2,
  "durationMinutes": null,
  "coefficient": null,
  "source": "Official entrance-examination programme for PhD (aspirantura) study, specialty 113 Applied Mathematics, Ternopil Ivan Puluj National Technical University (2024). The examination ticket contains three theoretical questions from different sections; no past tickets were found. Partial transcription: section 4 topics 4.1-4.6. https://phd.tntu.edu.ua/wp-content/uploads/2024/07/isp113phd2024.pdf",
  "university": {
   "name": "UA - Тернопільський національний технічний університет імені Івана Пулюя",
   "nameAr": "جامعة ترنوبل التقنية الوطنية باسم إيفان بوليوي",
   "slug": "ua-ternopil-national-technical-university"
  },
  "specialty": {
   "name": "Applied Mathematics",
   "nameAr": "الرياضيات التطبيقية",
   "slug": "applied-mathematics"
  },
  "problems": [
   {
    "problemNumber": 1,
    "title": "4.1",
    "difficulty": "medium",
    "tags": [
     "probability"
    ],
    "statement": "Загальне поняття випадкової події та стохастичного експерименту, випадкової величини та вектора; функції розподілу; незалежні випадкові величини. Послідовності випадкових величин: поняття збіжності послідовності випадкових величин; нерівність Чебишева; закон великих чисел.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 2,
    "title": "4.2",
    "difficulty": "medium",
    "tags": [
     "probability",
     "limit theorems"
    ],
    "statement": "Слабка збіжність випадкових величин; характеристичні функції випадкових величин; схема незалежних випробувань Бернуллі, граничні теореми Пуассона та Муавра-Лапласа; центральна гранична теорема.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 3,
    "title": "4.3",
    "difficulty": "medium",
    "tags": [
     "mathematical statistics"
    ],
    "statement": "Основні поняття математичної статистики: вибірка, варіаційний ряд та емпірична функція розподілу; вибіркові характеристики.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 4,
    "title": "4.4",
    "difficulty": "medium",
    "tags": [
     "mathematical statistics",
     "estimation"
    ],
    "statement": "Оцінки невідомих параметрів розподілу: класифікація оцінок; незміщені оцінки з мінімальною дисперсією; оцінки найбільшої правдоподібності; метод моментів; довірчі інтервали та інтервальне оцінювання.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 5,
    "title": "4.5",
    "difficulty": "medium",
    "tags": [
     "mathematical statistics",
     "hypothesis testing"
    ],
    "statement": "Статистичні гіпотези та статистичні критерії. Критерії згоди; перевірка гіпотези про вигляд розподілу, критерій $\\chi^2$; параметричні гіпотези; вибір з двох простих гіпотез; критерій Неймана-Пірсона; критерій відношення правдоподібності.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 6,
    "title": "4.6",
    "difficulty": "medium",
    "tags": [
     "regression analysis"
    ],
    "statement": "Статистичне дослідження залежностей. Регресійний аналіз, метод найменших квадратів. Лінійна регресія. Оцінювання параметрів лінійної регресії.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "vn-cantho-2006-general-01",
  "legacyId": -900040,
  "title": "Master's entrance equivalent (tuyển sinh thạc sĩ, NOT doctoral) — Analysis, sample paper 01 (close to the 2006 paper), Can Tho University",
  "examType": "general",
  "year": 2006,
  "examNumber": 1,
  "durationMinutes": 180,
  "coefficient": null,
  "source": "Unofficial compilation 'Tổng hợp đề thi tuyển sinh thạc sĩ Toán học Đại học Cần Thơ 2001-2012' (Can Tho University master's-entrance mathematics papers, compiled 2013), Analysis sample paper 01 (close to the 2006 Analysis paper); partial transcription (Questions 1, 3, 7), Vietnamese original. https://www.slideshare.net/slideshow/de-thi-cao-hoc-can-tho/148577831",
  "university": {
   "name": "VN - Can Tho University (Đại học Cần Thơ)",
   "nameAr": "جامعة كان ثو",
   "slug": "vn-can-tho-university"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 1,
    "title": "Triple integral",
    "difficulty": "medium",
    "tags": [
     "multivariable calculus"
    ],
    "statement": "Câu 1 (1,0 điểm). Tính tích phân $$K=\\iiint_V xyz\\,dx\\,dy\\,dz$$ với $V$ là vật thể giới hạn bởi các mặt $x+y=1$ và $0\\le z\\le xy$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 3,
    "title": "Extrema of a function of two variables",
    "difficulty": "medium",
    "tags": [
     "multivariable calculus"
    ],
    "statement": "Câu 3 (1,5 điểm). Tìm cực trị (nếu có) của hàm số $f(x,y)=2x^3+12xy-6y^2+3$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 7,
    "title": "Equivalent metric",
    "difficulty": "medium",
    "tags": [
     "metric spaces"
    ],
    "statement": "Câu 7 (1,0 điểm). Cho $E$ là không gian mêtric với khoảng cách $d$. Chứng minh $$\\rho(x,y)=\\frac{d(x,y)}{1+d(x,y)},\\quad \\forall x,y\\in E$$ cũng là một khoảng cách trong $E$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "vn-cantho-2001-general-01",
  "legacyId": -900041,
  "title": "Master's entrance equivalent (tuyển sinh thạc sĩ, NOT doctoral) — Analysis 2001, Can Tho University",
  "examType": "general",
  "year": 2001,
  "examNumber": 1,
  "durationMinutes": 180,
  "coefficient": null,
  "source": "Unofficial compilation 'Tổng hợp đề thi tuyển sinh thạc sĩ Toán học Đại học Cần Thơ 2001-2012' (compiled 2013), Analysis paper 2001; partial transcription (Questions 2, 4, 6), Vietnamese original. https://www.slideshare.net/slideshow/de-thi-cao-hoc-can-tho/148577831",
  "university": {
   "name": "VN - Can Tho University (Đại học Cần Thơ)",
   "nameAr": "جامعة كان ثو",
   "slug": "vn-can-tho-university"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 2,
    "title": "Extrema of a function of two variables",
    "difficulty": "medium",
    "tags": [
     "multivariable calculus"
    ],
    "statement": "Câu 2 Tính cực trị (nếu có) của hàm số $f(x,y)=y^3-x^2-2xy-x-2y$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 4,
    "title": "Power series convergence",
    "difficulty": "medium",
    "tags": [
     "series"
    ],
    "statement": "Câu 4 Tìm khoảng hội tụ và khảo sát tính hội tụ ở hai đầu khoảng đó của chuỗi $$\\sum_{n=1}^{\\infty}\\frac{(n+1)x^{2n}}{2n+1}.$$",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 6,
    "title": "Compact set in R^3",
    "difficulty": "medium",
    "tags": [
     "topology",
     "compactness"
    ],
    "statement": "Câu 6 Cho $D=\\{(x;y;z):x^2+y^2+z^2+xy+yz+zx\\le 1\\}$. Chứng minh rằng $D$ compăc trong $\\mathbb R^3$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "za-rhodes-2011-general-01",
  "legacyId": -900042,
  "title": "Mathematics Honours examination — Geometry (Lie Theory), Rhodes University, June 2011",
  "examType": "general",
  "year": 2011,
  "examNumber": 1,
  "durationMinutes": 180,
  "coefficient": null,
  "source": "Official Rhodes University Department of Mathematics (Pure & Applied) examination paper: Mathematics Honours, Geometry (Lie Theory), June 2011, duration 3 hours, full marks 100; partial transcription (Questions 2, 3(a)-(b), 4(a), 5(c)). http://www.ru.ac.za/media/rhodesuniversity/content/mathematics/documents/honours/geometry/exams/Exam11-Geom.pdf",
  "university": {
   "name": "ZA - Rhodes University",
   "nameAr": "جامعة رودس",
   "slug": "za-rhodes-university"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 2,
    "title": "Unitary groups and maximal torus",
    "difficulty": "hard",
    "tags": [
     "lie groups",
     "unitary group"
    ],
    "statement": "(a) Explain what is meant by the Hermitian inner product on the complex vector space $\\mathbb C^n$. Hence, define the unitary groups $U(n)$ and $SU(n)$.\n\n(b) Prove that a linear transformation on $\\mathbb C^n$ preserves the Hermitian inner product if and only if its matrix $A$ satisfies $A\\bar A^{\\top}=1$.\n\n(c) Define the terms maximal torus and center of a matrix Lie group. What is the maximal torus in $U(n)$? (Make a clear statement but DO NOT prove it.) Find the center of $U(n)$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 3,
    "title": "Matrix exponential and tangent space of SL(2,C)",
    "difficulty": "hard",
    "tags": [
     "lie theory",
     "matrix exponential"
    ],
    "statement": "(a) Define the matrix exponential $e^A$, and then show (by term-by-term differentiation, or otherwise) that $\\frac{d}{dt}e^{tA}=Ae^{tA}=e^{tA}A$.\n\n(b) Define the tangent space at (the identity) $1$ of a matrix Lie group $G$, $T_1(G)$. Hence, find $T_1(SL(2,\\mathbb C))$. Verify that $T_1(SL(2,\\mathbb C))$ is (real) Lie algebra of dimension three.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 4,
    "title": "Simplicity of sl(n,C)",
    "difficulty": "hard",
    "tags": [
     "lie algebras"
    ],
    "statement": "(a) Define the term ideal (of a Lie algebra), and then explain what is meant by saying that a Lie algebra is simple. Hence, prove that $\\mathfrak{sl}(n,\\mathbb C)$ is simple.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 5,
    "title": "SU(n) normal in U(n)",
    "difficulty": "medium",
    "tags": [
     "lie groups"
    ],
    "statement": "Prove that (the special unitary group) $SU(n)$ is a normal subgroup of (the unitary group) $U(n)$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 },
 {
  "slug": "za-rhodes-2013-general-01",
  "legacyId": -900043,
  "title": "Mathematics Honours examination — Geometry (Lie Theory), Rhodes University, June 2013",
  "examType": "general",
  "year": 2013,
  "examNumber": 1,
  "durationMinutes": 180,
  "coefficient": null,
  "source": "Official Rhodes University Department of Mathematics (Pure & Applied) examination paper: Mathematics Honours, Geometry (Lie Theory), June 2013, duration 3 hours, full marks 100; partial transcription (Questions 2, 3, 4, 6). https://www.ru.ac.za/media/rhodesuniversity/content/mathematics/documents/honours/geometry/exams/Exam13-Geom.pdf",
  "university": {
   "name": "ZA - Rhodes University",
   "nameAr": "جامعة رودس",
   "slug": "za-rhodes-university"
  },
  "specialty": {
   "name": "Mathematics",
   "nameAr": "الرياضيات",
   "slug": "mathematics"
  },
  "problems": [
   {
    "problemNumber": 2,
    "title": "SU(2): group, path-connectedness, center",
    "difficulty": "hard",
    "tags": [
     "lie groups"
    ],
    "statement": "(a) Show that a linear transformation on $\\mathbb C^n$ preserves the Hermitian inner product if and only if its matrix $A$ satisfies the condition $A\\bar A^{\\top}=1$.\n\n(b) Define the (special unitary) group $SU(2)$, and then verify that it is a group. Is $SU(2)$ path-connected? Make a clear statement and then prove it.\n\n(c) Define the center $Z(G)$ of a group $G$, and then determine $Z(SU(2))$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 3,
    "title": "Tangent space of SU(n) and determinant of exponential",
    "difficulty": "hard",
    "tags": [
     "lie theory"
    ],
    "statement": "(a) Define the tangent space $T_1G$ of a matrix (Lie) group $G$. Hence show that $T_1SU(n)$ consists of all $n\\times n$ complex matrices $X$ such that $X+\\bar X^{\\top}=0$ and $\\operatorname{Tr}(X)=0$.\n\n(b) Prove that for any square matrix $A$, $\\det e^{A}=e^{\\operatorname{Tr}(A)}$.\n\n(c) If $A$ is an $n\\times n$ complex matrix such that $A\\bar A^{\\top}=1$, show that $|\\det(A)|=1$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 4,
    "title": "Ideals and simplicity of sl(n,C)",
    "difficulty": "hard",
    "tags": [
     "lie algebras"
    ],
    "statement": "(a) Define the term ideal (of a Lie algebra), and then prove that if $\\varphi:\\mathfrak g\\to\\mathfrak g'$ is a Lie algebra homomorphism, then its kernel is an ideal.\n\n(b) Explain what is meant by saying that a Lie algebra is simple. Hence prove that $\\mathfrak{sl}(n,\\mathbb C)$ is simple.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   },
   {
    "problemNumber": 6,
    "title": "GL(n,R) open; products of exponentials",
    "difficulty": "hard",
    "tags": [
     "lie groups"
    ],
    "statement": "(a) Show that $GL(n,\\mathbb R)$ is open in $M_n(\\mathbb R)=\\mathbb R^{n^2}$.\n\n(b) Let $G$ be a path-connected matrix Lie group. Prove that each element of $G$ has the form $e^{X_1}e^{X_2}\\cdots e^{X_m}$ for some $X_1,X_2,\\dots,X_m\\in T_1G$.",
    "solution": null,
    "remark": null,
    "hasSolution": false
   }
  ]
 }
];
