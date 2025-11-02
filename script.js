// 初始化当前时间显示
function updateTime() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    
    const timeString = `${year}年${month}月${day}日 ${hours}:${minutes}:${seconds}`;
    document.getElementById('current-time').textContent = timeString;
}

// 每秒更新时间
setInterval(updateTime, 1000);
updateTime(); // 立即执行一次

// 全屏切换功能
function toggleFullScreen() {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => {
            console.log(`Error attempting to enable fullscreen: ${err.message}`);
        });
    } else {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        }
    }
}

// 页面加载完成后添加全屏切换功能
document.addEventListener('DOMContentLoaded', function() {
    // 添加全屏切换按钮
    const fullScreenBtn = document.createElement('div');
    fullScreenBtn.innerHTML = '⛶';
    fullScreenBtn.style.position = 'fixed';
    fullScreenBtn.style.top = '20px';
    fullScreenBtn.style.right = '20px';
    fullScreenBtn.style.fontSize = '24px';
    fullScreenBtn.style.cursor = 'pointer';
    fullScreenBtn.style.zIndex = '1000';
    fullScreenBtn.style.color = '#4facfe';
    fullScreenBtn.title = '切换全屏模式';
    fullScreenBtn.addEventListener('click', toggleFullScreen);
    document.body.appendChild(fullScreenBtn);
});

// 移动端检测函数
function isMobileDevice() {
    return (typeof window.orientation !== "undefined") || (navigator.userAgent.indexOf('IEMobile') !== -1);
};

// 初始化粒子背景效果
document.addEventListener('DOMContentLoaded', function() {
    // 根据设备类型设置粒子数量和效果
    const isMobile = isMobileDevice();
    
    particlesJS('particles-js', {
        particles: {
            number: {
                value: isMobile ? 15 : 30,  // 移动端进一步减少粒子数量以提高性能
                density: {
                    enable: true,
                    value_area: 800
                }
            },
            color: {
                value: "#4facfe"
            },
            shape: {
                type: "circle",
                stroke: {
                    width: 0,
                    color: "#000000"
                }
            },
            opacity: {
                value: 0.5,
                random: false,  // 禁用随机透明度以提高性能
                anim: {
                    enable: false,  // 禁用透明度动画以提高性能
                    speed: 1,
                    opacity_min: 0.1,
                    sync: false
                }
            },
            size: {
                value: 2,  // 减小粒子尺寸
                random: false,  // 禁用随机大小以提高性能
                anim: {
                    enable: false,  // 禁用大小动画以提高性能
                    speed: 2,
                    size_min: 0.1,
                    sync: false
                }
            },
            line_linked: {
                enable: !isMobile,  // 移动端禁用连线以提高性能
                distance: 100,  // 减小连线距离
                color: "#4facfe",
                opacity: 0.3,  // 降低连线透明度
                width: 1
            },
            move: {
                enable: true,
                speed: isMobile ? 0.25 : 0.5,  // 移动端进一步降低移动速度
                direction: "none",
                random: false,  // 禁用随机移动以提高性能
                straight: false,
                out_mode: "out",
                bounce: false,
                attract: {
                    enable: false,  // 禁用吸引效果以提高性能
                    rotateX: 600,
                    rotateY: 1200
                }
            }
        },
        interactivity: {
            detect_on: "canvas",
            events: {
                onhover: {
                    enable: false,  // 禁用悬停效果以提高性能
                    mode: "grab"
                },
                onclick: {
                    enable: false,  // 禁用点击效果以提高性能
                    mode: "push"
                },
                resize: true
            },
            modes: {
                grab: {
                    distance: 140,
                    line_linked: {
                        opacity: 1
                    }
                },
                push: {
                    particles_nb: 1
                }
            }
        },
        retina_detect: true
    });

    // 初始化中国地图
    initChinaMap();
});

// 初始化中国地图
function initChinaMap() {
    const chartDom = document.getElementById('china-map');
    const myChart = echarts.init(chartDom);
    
    // 使用更完整的中国地图数据
    // 优先从本地加载地图数据
    fetch('china.json')
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(mapData => {
            echarts.registerMap('china', mapData);
            renderChinaMap(myChart);
        })
        .catch(error => {
            console.error('从本地加载地图数据失败:', error);
            // 如果本地加载失败，尝试从CDN加载
            const mapUrls = [
                'https://cdn.jsdelivr.net/npm/echarts@5.4.3/map/json/china.json',
                'https://cdnjs.cloudflare.com/ajax/libs/echarts/5.4.3/map/json/china.json',
                'https://unpkg.com/echarts@5.4.3/map/json/china.json',
                'https://cdn.jsdelivr.net/npm/echarts/map/json/china.json'
            ];
            
            let mapLoaded = false;
            
            function loadMapData(index) {
                if (index >= mapUrls.length) {
                    // 所有CDN都加载失败，使用本地简化数据
                    console.warn('所有CDN加载失败，使用本地简化数据');
                    useLocalMapData();
                    return;
                }
                
                fetch(mapUrls[index])
                    .then(response => {
                        if (!response.ok) {
                            throw new Error(`HTTP error! status: ${response.status}`);
                        }
                        return response.json();
                    })
                    .then(mapData => {
                        if (!mapLoaded) { // 防止重复注册
                            mapLoaded = true;
                            echarts.registerMap('china', mapData);
                            renderChinaMap(myChart);
                        }
                    })
                    .catch(error => {
                        console.error(`从 ${mapUrls[index]} 加载地图数据失败:`, error);
                        // 尝试下一个CDN
                        loadMapData(index + 1);
                    });
            }
            
            // 开始加载地图数据
            loadMapData(0);
        });
    
    // 使用本地简化数据作为最后的备选方案
    function useLocalMapData() {
        const simplifiedMapData = {
            "type": "FeatureCollection",
            "features": [
                {
                    "type": "Feature",
                    "properties": { "name": "北京", "cp": [116.4074, 39.9042], "id": "110000" },
                    "geometry": {
                        "type": "Polygon",
                        "coordinates": [
                            [[116.3, 39.8], [116.5, 39.8], [116.5, 40.0], [116.3, 40.0], [116.3, 39.8]]
                        ]
                    }
                },
                {
                    "type": "Feature",
                    "properties": { "name": "天津", "cp": [117.2009, 39.0851], "id": "120000" },
                    "geometry": {
                        "type": "Polygon",
                        "coordinates": [
                            [[117.1, 38.9], [117.3, 38.9], [117.3, 39.2], [117.1, 39.2], [117.1, 38.9]]
                        ]
                    }
                },
                {
                    "type": "Feature",
                    "properties": { "name": "河北", "cp": [114.5215, 38.0455], "id": "130000" },
                    "geometry": {
                        "type": "Polygon",
                        "coordinates": [
                            [[114.0, 37.0], [116.0, 37.0], [116.0, 40.0], [114.0, 40.0], [114.0, 37.0]]
                        ]
                    }
                },
                {
                    "type": "Feature",
                    "properties": { "name": "山西", "cp": [112.5492, 37.8570], "id": "140000" },
                    "geometry": {
                        "type": "Polygon",
                        "coordinates": [
                            [[111.0, 35.5], [113.0, 35.5], [113.0, 39.5], [111.0, 39.5], [111.0, 35.5]]
                        ]
                    }
                },
                {
                    "type": "Feature",
                    "properties": { "name": "内蒙古", "cp": [111.6708, 40.8183], "id": "150000" },
                    "geometry": {
                        "type": "Polygon",
                        "coordinates": [
                            [[109.0, 39.0], [122.0, 39.0], [122.0, 50.0], [109.0, 50.0], [109.0, 39.0]]
                        ]
                    }
                },
                {
                    "type": "Feature",
                    "properties": { "name": "辽宁", "cp": [123.4291, 41.7969], "id": "210000" },
                    "geometry": {
                        "type": "Polygon",
                        "coordinates": [
                            [[121.0, 39.5], [124.0, 39.5], [124.0, 42.5], [121.0, 42.5], [121.0, 39.5]]
                        ]
                    }
                },
                {
                    "type": "Feature",
                    "properties": { "name": "吉林", "cp": [125.3245, 43.8868], "id": "220000" },
                    "geometry": {
                        "type": "Polygon",
                        "coordinates": [
                            [[122.0, 42.0], [127.0, 42.0], [127.0, 46.0], [122.0, 46.0], [122.0, 42.0]]
                        ]
                    }
                },
                {
                    "type": "Feature",
                    "properties": { "name": "黑龙江", "cp": [126.6425, 45.7570], "id": "230000" },
                    "geometry": {
                        "type": "Polygon",
                        "coordinates": [
                            [[124.0, 44.0], [130.0, 44.0], [130.0, 52.0], [124.0, 52.0], [124.0, 44.0]]
                        ]
                    }
                },
                {
                    "type": "Feature",
                    "properties": { "name": "上海", "cp": [121.4737, 31.2304], "id": "310000" },
                    "geometry": {
                        "type": "Polygon",
                        "coordinates": [
                            [[121.3, 31.1], [121.6, 31.1], [121.6, 31.3], [121.3, 31.3], [121.3, 31.1]]
                        ]
                    }
                },
                {
                    "type": "Feature",
                    "properties": { "name": "江苏", "cp": [118.7969, 32.0603], "id": "320000" },
                    "geometry": {
                        "type": "Polygon",
                        "coordinates": [
                            [[117.0, 31.0], [120.0, 31.0], [120.0, 35.0], [117.0, 35.0], [117.0, 31.0]]
                        ]
                    }
                },
                {
                    "type": "Feature",
                    "properties": { "name": "浙江", "cp": [120.1551, 30.2741], "id": "330000" },
                    "geometry": {
                        "type": "Polygon",
                        "coordinates": [
                            [[119.0, 28.0], [122.0, 28.0], [122.0, 31.0], [119.0, 31.0], [119.0, 28.0]]
                        ]
                    }
                },
                {
                    "type": "Feature",
                    "properties": { "name": "安徽", "cp": [117.2272, 31.8206], "id": "340000" },
                    "geometry": {
                        "type": "Polygon",
                        "coordinates": [
                            [[115.0, 30.0], [118.0, 30.0], [118.0, 33.0], [115.0, 33.0], [115.0, 30.0]]
                        ]
                    }
                },
                {
                    "type": "Feature",
                    "properties": { "name": "福建", "cp": [119.2962, 26.0753], "id": "350000" },
                    "geometry": {
                        "type": "Polygon",
                        "coordinates": [
                            [[117.0, 24.0], [120.0, 24.0], [120.0, 28.0], [117.0, 28.0], [117.0, 24.0]]
                        ]
                    }
                },
                {
                    "type": "Feature",
                    "properties": { "name": "江西", "cp": [115.8582, 28.6829], "id": "360000" },
                    "geometry": {
                        "type": "Polygon",
                        "coordinates": [
                            [[114.0, 26.0], [117.0, 26.0], [117.0, 30.0], [114.0, 30.0], [114.0, 26.0]]
                        ]
                    }
                },
                {
                    "type": "Feature",
                    "properties": { "name": "山东", "cp": [117.0204, 36.6708], "id": "370000" },
                    "geometry": {
                        "type": "Polygon",
                        "coordinates": [
                            [[116.0, 35.0], [120.0, 35.0], [120.0, 38.0], [116.0, 38.0], [116.0, 35.0]]
                        ]
                    }
                },
                {
                    "type": "Feature",
                    "properties": { "name": "河南", "cp": [113.6654, 34.7578], "id": "410000" },
                    "geometry": {
                        "type": "Polygon",
                        "coordinates": [
                            [[111.0, 32.0], [115.0, 32.0], [115.0, 36.0], [111.0, 36.0], [111.0, 32.0]]
                        ]
                    }
                },
                {
                    "type": "Feature",
                    "properties": { "name": "湖北", "cp": [114.3419, 30.5465], "id": "420000" },
                    "geometry": {
                        "type": "Polygon",
                        "coordinates": [
                            [[111.0, 29.0], [115.0, 29.0], [115.0, 32.0], [111.0, 32.0], [111.0, 29.0]]
                        ]
                    }
                },
                {
                    "type": "Feature",
                    "properties": { "name": "湖南", "cp": [112.9823, 28.1951], "id": "430000" },
                    "geometry": {
                        "type": "Polygon",
                        "coordinates": [
                            [[110.0, 26.0], [113.0, 26.0], [113.0, 30.0], [110.0, 30.0], [110.0, 26.0]]
                        ]
                    }
                },
                {
                    "type": "Feature",
                    "properties": { "name": "广东", "cp": [113.2644, 23.1291], "id": "440000" },
                    "geometry": {
                        "type": "Polygon",
                        "coordinates": [
                            [[110.0, 21.0], [115.0, 21.0], [115.0, 24.0], [110.0, 24.0], [110.0, 21.0]]
                        ]
                    }
                },
                {
                    "type": "Feature",
                    "properties": { "name": "海南", "cp": [110.3312, 20.0319], "id": "460000" },
                    "geometry": {
                        "type": "Polygon",
                        "coordinates": [
                            [[109.0, 18.0], [111.0, 18.0], [111.0, 20.0], [109.0, 20.0], [109.0, 18.0]]
                        ]
                    }
                },
                {
                    "type": "Feature",
                    "properties": { "name": "四川", "cp": [104.0657, 30.6595], "id": "510000" },
                    "geometry": {
                        "type": "Polygon",
                        "coordinates": [
                            [[102.0, 28.0], [107.0, 28.0], [107.0, 33.0], [102.0, 33.0], [102.0, 28.0]]
                        ]
                    }
                },
                {
                    "type": "Feature",
                    "properties": { "name": "贵州", "cp": [106.6207, 26.6477], "id": "520000" },
                    "geometry": {
                        "type": "Polygon",
                        "coordinates": [
                            [[105.0, 25.0], [108.0, 25.0], [108.0, 28.0], [105.0, 28.0], [105.0, 25.0]]
                        ]
                    }
                },
                {
                    "type": "Feature",
                    "properties": { "name": "云南", "cp": [102.7098, 25.0384], "id": "530000" },
                    "geometry": {
                        "type": "Polygon",
                        "coordinates": [
                            [[99.0, 23.0], [105.0, 23.0], [105.0, 28.0], [99.0, 28.0], [99.0, 23.0]]
                        ]
                    }
                },
                {
                    "type": "Feature",
                    "properties": { "name": "陕西", "cp": [108.9480, 34.2632], "id": "610000" },
                    "geometry": {
                        "type": "Polygon",
                        "coordinates": [
                            [[107.0, 33.0], [110.0, 33.0], [110.0, 36.0], [107.0, 36.0], [107.0, 33.0]]
                        ]
                    }
                },
                {
                    "type": "Feature",
                    "properties": { "name": "甘肃", "cp": [103.8236, 36.0580], "id": "620000" },
                    "geometry": {
                        "type": "Polygon",
                        "coordinates": [
                            [[101.0, 33.0], [105.0, 33.0], [105.0, 38.0], [101.0, 38.0], [101.0, 33.0]]
                        ]
                    }
                },
                {
                    "type": "Feature",
                    "properties": { "name": "青海", "cp": [101.7789, 36.6232], "id": "630000" },
                    "geometry": {
                        "type": "Polygon",
                        "coordinates": [
                            [[97.0, 34.0], [102.0, 34.0], [102.0, 38.0], [97.0, 38.0], [97.0, 34.0]]
                        ]
                    }
                },
                {
                    "type": "Feature",
                    "properties": { "name": "宁夏", "cp": [106.2587, 38.4713], "id": "640000" },
                    "geometry": {
                        "type": "Polygon",
                        "coordinates": [
                            [[105.0, 37.0], [107.0, 37.0], [107.0, 39.0], [105.0, 39.0], [105.0, 37.0]]
                        ]
                    }
                },
                {
                    "type": "Feature",
                    "properties": { "name": "新疆", "cp": [87.6177, 43.7928], "id": "650000" },
                    "geometry": {
                        "type": "Polygon",
                        "coordinates": [
                            [[80.0, 35.0], [95.0, 35.0], [95.0, 48.0], [80.0, 48.0], [80.0, 35.0]]
                        ]
                    }
                },
                {
                    "type": "Feature",
                    "properties": { "name": "西藏", "cp": [91.1322, 29.6604], "id": "540000" },
                    "geometry": {
                        "type": "Polygon",
                        "coordinates": [
                            [[82.0, 28.0], [95.0, 28.0], [95.0, 35.0], [82.0, 35.0], [82.0, 28.0]]
                        ]
                    }
                },
                {
                    "type": "Feature",
                    "properties": { "name": "广西", "cp": [108.3200, 22.8240], "id": "450000" },
                    "geometry": {
                        "type": "Polygon",
                        "coordinates": [
                            [[107.0, 22.0], [111.0, 22.0], [111.0, 25.0], [107.0, 25.0], [107.0, 22.0]]
                        ]
                    }
                },
                {
                    "type": "Feature",
                    "properties": { "name": "重庆", "cp": [106.5505, 29.5638], "id": "500000" },
                    "geometry": {
                        "type": "Polygon",
                        "coordinates": [
                            [[106.0, 29.0], [108.0, 29.0], [108.0, 30.0], [106.0, 30.0], [106.0, 29.0]]
                        ]
                    }
                }
            ]
        };
        
        echarts.registerMap('china', simplifiedMapData);
        renderChinaMap(myChart);
    }
}

// 渲染中国地图
function renderChinaMap(myChart) {
    // 模拟数据
    const data = [
        { name: '北京', value: 95 },
        { name: '天津', value: 88 },
        { name: '河北', value: 76 },
        { name: '山西', value: 72 },
        { name: '内蒙古', value: 68 },
        { name: '辽宁', value: 82 },
        { name: '吉林', value: 70 },
        { name: '黑龙江', value: 65 },
        { name: '上海', value: 98 },
        { name: '江苏', value: 92 },
        { name: '浙江', value: 90 },
        { name: '安徽', value: 78 },
        { name: '福建', value: 85 },
        { name: '江西', value: 75 },
        { name: '山东', value: 87 },
        { name: '河南', value: 80 },
        { name: '湖北', value: 83 },
        { name: '湖南', value: 79 },
        { name: '广东', value: 94 },
        { name: '广西', value: 74 },
        { name: '海南', value: 77 },
        { name: '重庆', value: 81 },
        { name: '四川', value: 84 },
        { name: '贵州', value: 73 },
        { name: '云南', value: 71 },
        { name: '西藏', value: 60 },
        { name: '陕西', value: 78 },
        { name: '甘肃', value: 69 },
        { name: '青海', value: 62 },
        { name: '宁夏', value: 67 },
        { name: '新疆', value: 65 }
    ];
    
    const option = {
        title: {
            text: '中国十五五规划实施情况',
            subtext: '各省市发展指数',
            left: 'center',
            textStyle: {
                color: '#e0f7fa'
            },
            subtextStyle: {
                color: '#a0d2eb'
            }
        },
        tooltip: {
            trigger: 'item',
            formatter: function (params) {
                if (params.data) {
                    return params.name + '<br/>' + '发展指数: ' + params.value;
                } else {
                    return params.name;
                }
            }
        },
        visualMap: {
            min: 60,
            max: 100,
            inRange: {
                color: ['#3a8fd4', '#4facfe', '#00f2fe']
            },
            textStyle: {
                color: '#e0f7fa'
            },
            calculable: true
        },
        series: [
            {
                name: '中国十五五规划',
                type: 'map',
                map: 'china',
                roam: true,
                zoom: 1.2,
                scaleLimit: {
                    min: 0.5,
                    max: 5
                },
                label: {
                    show: true,
                    color: '#ffffff',
                    fontSize: 10
                },
                emphasis: {
                    label: {
                        show: true,
                        color: '#ffffff',
                        fontSize: 12
                    },
                    itemStyle: {
                        areaColor: '#8e2de2'
                    }
                },
                data: data
            }
        ]
    };
    
    // 标注特殊区域（如雄安新区）
    const markPoints = {
        symbol: 'pin',
        symbolSize: 40,
        label: {
            show: true,
            color: '#ffffff',
            fontSize: 12,
            fontWeight: 'bold'
        },
        data: [
            { name: '雄安新区', coord: [115.98, 38.98] },
            { name: '北京副中心', coord: [116.65, 39.9] },
            { name: '粤港澳大湾区', coord: [113.3, 23.1] },
            { name: '长三角一体化', coord: [121.5, 31.2] }
        ],
        itemStyle: {
            color: '#ff4d4f'
        }
    };
    
    // 添加特殊区域标记
    option.series.push({
        name: '重点区域',
        type: 'scatter',
        coordinateSystem: 'geo',
        symbol: markPoints.symbol,
        symbolSize: markPoints.symbolSize,
        label: markPoints.label,
        data: markPoints.data,
        itemStyle: markPoints.itemStyle
    });
    
    // 渲染图表
    myChart.setOption(option, true);
    
    // 监听城市群按钮点击事件（支持触摸和鼠标事件）
    document.querySelectorAll('.cluster-btn').forEach(button => {
        // 鼠标事件
        button.addEventListener('click', function() {
            // 移除所有按钮的激活状态
            document.querySelectorAll('.cluster-btn').forEach(btn => {
                btn.classList.remove('active');
            });
            
            // 添加当前按钮的激活状态
            this.classList.add('active');
            
            // 获取城市群名称
            const cluster = this.getAttribute('data-cluster');
            
            // 根据选择的城市群调整地图视图
            switch(cluster) {
                case 'jingjinji':
                    myChart.dispatchAction({
                        type: 'geoRoam',
                        animation: {
                            duration: 1000
                        },
                        zoom: 3,
                        originX: 600,
                        originY: 400
                    });
                    break;
                case 'yangtze':
                    myChart.dispatchAction({
                        type: 'geoRoam',
                        animation: {
                            duration: 1000
                        },
                        zoom: 2,
                        originX: 700,
                        originY: 500
                    });
                    break;
                case 'pearl':
                    myChart.dispatchAction({
                        type: 'geoRoam',
                        animation: {
                            duration: 1000
                        },
                        zoom: 2.5,
                        originX: 500,
                        originY: 600
                    });
                    break;
            }
        });
        
        // 触摸事件支持
        button.addEventListener('touchstart', function(e) {
            e.preventDefault(); // 防止触摸时的默认行为
            this.classList.add('active');
        });
        
        button.addEventListener('touchend', function(e) {
            e.preventDefault();
            this.classList.remove('active');
            
            // 移除所有按钮的激活状态
            document.querySelectorAll('.cluster-btn').forEach(btn => {
                btn.classList.remove('active');
            });
            
            // 添加当前按钮的激活状态
            this.classList.add('active');
            
            // 获取城市群名称
            const cluster = this.getAttribute('data-cluster');
            
            // 根据选择的城市群调整地图视图
            switch(cluster) {
                case 'jingjinji':
                    myChart.dispatchAction({
                        type: 'geoRoam',
                        animation: {
                            duration: 1000
                        },
                        zoom: 3,
                        originX: 600,
                        originY: 400
                    });
                    break;
                case 'yangtze':
                    myChart.dispatchAction({
                        type: 'geoRoam',
                        animation: {
                            duration: 1000
                        },
                        zoom: 2,
                        originX: 700,
                        originY: 500
                    });
                    break;
                case 'pearl':
                    myChart.dispatchAction({
                        type: 'geoRoam',
                        animation: {
                            duration: 1000
                        },
                        zoom: 2.5,
                        originX: 500,
                        originY: 600
                    });
                    break;
            }
        });
        
        // 鼠标悬停效果（在非触摸设备上）
        button.addEventListener('mouseenter', function() {
            if (!('ontouchstart' in window)) {
                this.classList.add('hover');
            }
        });
        
        button.addEventListener('mouseleave', function() {
            this.classList.remove('hover');
        });
    });
    
    // 窗口大小改变时重置图表大小
    window.addEventListener('resize', function() {
        myChart.resize();
    });
}

// 添加一些交互动画效果
document.addEventListener('DOMContentLoaded', function() {
    // 为统计卡片添加进入动画
    const statCards = document.querySelectorAll('.stat-card');
    statCards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, 300 + index * 100);
    });
    
    // 为技术指标添加动画
    const progressBars = document.querySelectorAll('.progress');
    progressBars.forEach(bar => {
        const width = bar.style.width;
        bar.style.width = '0';
        
        setTimeout(() => {
            bar.style.transition = 'width 1.5s ease';
            bar.style.width = width;
        }, 500);
    });
    
    // 为技术进度条添加动画
    const techBars = document.querySelectorAll('.tech-bar');
    techBars.forEach(bar => {
        const width = bar.style.width;
        bar.style.width = '0';
        
        setTimeout(() => {
            bar.style.transition = 'width 1.5s ease';
            bar.style.width = width;
        }, 800);
    });
    
    // 添加鼠标悬停效果到控制面板
    const controlPanel = document.querySelector('.control-panel');
    controlPanel.addEventListener('mousemove', function(e) {
        const x = e.clientX / window.innerWidth;
        const y = e.clientY / window.innerHeight;
        
        controlPanel.style.background = `radial-gradient(circle at ${x * 100}% ${y * 100}%, rgba(25, 52, 95, 0.8), rgba(15, 32, 64, 0.7))`;
    });
    
    // 添加鼠标悬停效果到数据面板
    const dataPanel = document.querySelector('.data-panel');
    dataPanel.addEventListener('mousemove', function(e) {
        const x = e.clientX / window.innerWidth;
        const y = e.clientY / window.innerHeight;
        
        dataPanel.style.background = `radial-gradient(circle at ${x * 100}% ${y * 100}%, rgba(25, 52, 95, 0.8), rgba(15, 32, 64, 0.7))`;
    });
});

// 添加动态数据更新功能
function updateData() {
    // 模拟数据更新
    const statValues = document.querySelectorAll('.stat-value');
    statValues.forEach(value => {
        // 获取当前值
        const currentValue = parseFloat(value.textContent);
        if (!isNaN(currentValue)) {
            // 随机小幅度变化
            const change = (Math.random() - 0.5) * 0.5;
            const newValue = Math.max(0, currentValue + change);
            
            // 添加动画效果
            value.style.transform = 'scale(1.1)';
            value.style.color = '#00f2fe';
            
            setTimeout(() => {
                value.textContent = newValue.toFixed(1);
                value.style.transform = 'scale(1)';
                value.style.color = '#4facfe';
            }, 300);
        }
    });
    
    // 每5秒更新一次数据
    setTimeout(updateData, 5000);
}

// 页面加载完成后启动数据更新
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(updateData, 5000);
});