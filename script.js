var API_URL = 'https://api.thingspeak.com/channels/3613623/feeds.json?api_key=PCON56SWAQY5U3NI&results=15';
var API_URL2 = 'https://api.thingspeak.com/channels/3615473/feeds.json?api_key=21EGVO1WZZJL7MM7&results=15';
var API_URL3 = 'https://api.thingspeak.com/channels/3615498/feeds.json?api_key=ZLF27F0J0N0IWX4Z&results=15';

var rawPoints1 = [];
var rawPoints2 = [];
var rawPoints3 = [];

var CHARTS = [
    { url: API_URL,  points: rawPoints1, div: 'chart_div',  title: 'Varaston 1 lämpötila' },
    { url: API_URL2, points: rawPoints2, div: 'chart_div2', title: 'Varaston 2 lämpötila' },
    { url: API_URL3, points: rawPoints3, div: 'chart_div3', title: 'Varaston 3 lämpötila' }
];

google.charts.load('current', { packages: ['corechart'] });
google.charts.setOnLoadCallback(function () {
    CHARTS.forEach(loadData);
});

function loadData(cfg) {
    fetch(cfg.url)
        .then(response => response.json())
        .then(data => {
            data.feeds.forEach(feed => {
                const time = new Date(feed.created_at);
                const temp = parseFloat(feed.field1);
                if (!isNaN(temp)) {
                    cfg.points.push([time, temp]);
                }
            });
            drawChart(cfg);
        })
        .catch(error => {
            console.error('ThingSpeak-haku epäonnistui:', error);
            document.getElementById(cfg.div).textContent = 'Datan haku epäonnistui';
        });
}

function pointStyle(y) {
    if (y <= 9 || y >= 13) {
        return 'point { size: 6; fill-color: #dc2626; }';
    } else if ((y > 9 && y < 10) || (y > 12 && y < 13)) {
        return 'point { size: 6; fill-color: #eab308; }';
    }
    return 'point { size: 6; fill-color: #297a14; }';
}

function drawChart(cfg) {
    var data = new google.visualization.DataTable();
    data.addColumn('string', 'Aika');
    data.addColumn('number', 'Lämpötila');
    data.addColumn({ type: 'string', role: 'style' });

    data.addRows(cfg.points.map(function (pt) {
        var x = pt[0].toLocaleTimeString('fi-FI', { hour: '2-digit', minute: '2-digit' });
        return [x, pt[1], pointStyle(pt[1])];
    }));

    var options = {
        hAxis: { title: 'Aika' },
        vAxis: { title: cfg.title },
        pointSize: 3,
        legend: { position: 'none' },
        colors: ['#000000']
    };

    var chart = new google.visualization.LineChart(document.getElementById(cfg.div));
    chart.draw(data, options);
}
