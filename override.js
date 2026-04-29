function main(config) {
    // 1. 结构完整性校验
    if (!config['proxy-groups']) return config;

    // 2. 定义高纯净度资源池（家宽聚合组）
    const resIPGroupName = "🏡 家宽专线";
    const resIPGroup = {
        name: resIPGroupName,
        type: "select",
        "include-all": true,
        filter: "(?i)家宽"
    };

    // 3. 将资源池优先推入策略组列表首位
    config['proxy-groups'].unshift(resIPGroup);

    // 4. 带指针纠偏的全局泛化注入
    for (let i = 0; i < config['proxy-groups'].length; i++) {
        let currentGroup = config['proxy-groups'][i];
        
        if (currentGroup.name !== resIPGroupName && 
            Array.isArray(currentGroup.proxies) && 
            currentGroup.type === 'select') {
            
            // 初始化动态游标
            let cursor = 0;
            const proxiesLen = currentGroup.proxies.length;
            
            // 线性扫描，跨越 DIRECT 和 REJECT 的占位
            while (cursor < proxiesLen) {
                // 统一转大写，防御机场端的不规范配置（如 direct 或 Reject）
                let nodeName = String(currentGroup.proxies[cursor]).toUpperCase();
                
                if (nodeName === 'DIRECT' || nodeName === 'REJECT') {
                    cursor++; // 游标向后偏移
                } else {
                    break; // 探测到常规节点或策略组，停止扫描
                }
            }
            

            // 【核心修正】在游标基础上再 +1，让出“首个有效节点”的默认选中位
            // 防御性编程：使用 Math.min 确保索引不会离谱溢出（虽然 JS splice 具备容错性，但显式限制更符合工程规范）
            const safeInsertIndex = Math.min(cursor + 1, currentGroup.proxies.length);
            
            // 使用 Array.prototype.splice 在游标锁定的精确位置插入家宽组
            // 参数定义: (起始索引, 删除数量, 插入元素)
            currentGroup.proxies.splice(safeInsertIndex, 0, resIPGroupName);
        }
    }

    return config;
}
