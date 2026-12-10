function home(){
  return '<section class="hero">'+
    '<div class="hero-copy"><div class="kicker">生活里的设计课 · 第 01 期</div>'+
    '<h1>让物品回到<br>它们该在的地方。</h1>'+
    '<p>观察真实结构，理解使用情境，组合候选策略。用实验比较取舍，再把方法迁移到陌生空间。</p>'+
    '<div class="hero-actions"><a class="btn solid" href="#start">从一次观察开始 →</a><a class="btn" href="#analyze">先看一个真实案例</a></div>'+
    '<div class="hero-path"><span>01 看结构与动作</span><i>→</i><span>02 拆解真实案例</span><i>→</i><span>03 验证并修订</span></div>'+
    '<div class="hero-meta"><span>真实物品</span><span>真实案例</span><span>亲手操作</span></div>'+
    '</div>'+
    '<div class="hero-media"><img src="'+IKEA+'" alt="白色洞洞板固定在书桌上方的墙面上，剪刀、网篮、胶带与线缆各得其所"></div>'+
  '</section>'+ 
  '';
}


const PAGE_VIEWS={home};

function handlePageAction(action){switch(action){}return true;}
