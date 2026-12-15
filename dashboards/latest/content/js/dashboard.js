/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 79.4348508634223, "KoPercent": 20.56514913657771};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.6815841584158416, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.6111111111111112, 500, 1500, "TC_01_Home_Page"], "isController": true}, {"data": [0.8828125, 500, 1500, "TC_03_Login"], "isController": true}, {"data": [0.8840125391849529, 500, 1500, "POST Login"], "isController": false}, {"data": [0.9037267080745341, 500, 1500, "TC_02_Search_Product"], "isController": true}, {"data": [0.2876712328767123, 500, 1500, "POST Add to Basket"], "isController": false}, {"data": [0.9065420560747663, 500, 1500, "GET Search Product"], "isController": false}, {"data": [0.6086956521739131, 500, 1500, "GET Home Page"], "isController": false}, {"data": [0.29491525423728815, 500, 1500, "TC_04_Add_To_Basket"], "isController": true}, {"data": [0.95, 500, 1500, "POST Register User"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1274, 262, 20.56514913657771, 294.00078492935677, 0, 3112, 225.0, 533.0, 540.0, 636.0, 4.262523253168453, 21.27136907629716, 1.6746215191345137], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["TC_01_Home_Page", 324, 9, 2.7777777777777777, 439.42901234567904, 0, 1412, 521.0, 541.0, 545.75, 621.75, 1.0828840812697818, 11.319277869433925, 0.20840661879472328], "isController": true}, {"data": ["TC_03_Login", 320, 23, 7.1875, 245.18124999999984, 0, 3112, 220.5, 248.80000000000007, 528.0, 559.95, 1.088279905591718, 1.9143636633967258, 0.30376719142163366], "isController": true}, {"data": ["POST Login", 319, 23, 7.210031347962382, 237.87460815047004, 1, 564, 221.0, 249.0, 528.0, 554.8000000000001, 1.0912661081482342, 1.9256342182480901, 0.30555557931178395], "isController": false}, {"data": ["TC_02_Search_Product", 322, 25, 7.763975155279503, 254.29813664596267, 0, 2343, 224.5, 379.0, 386.0, 701.54, 1.0841714337662163, 5.606383690627305, 0.22618360817808697], "isController": true}, {"data": ["POST Add to Basket", 292, 204, 69.86301369863014, 226.4794520547945, 17, 867, 219.0, 237.0, 327.39999999999714, 697.799999999999, 1.0079531646967854, 2.4946611598882966, 0.9540173147023085], "isController": false}, {"data": ["GET Search Product", 321, 25, 7.788161993769471, 248.429906542056, 18, 704, 224.0, 379.0, 385.9, 685.2599999999982, 1.0891102546007274, 5.64946787124749, 0.22792179378325012], "isController": false}, {"data": ["GET Home Page", 322, 9, 2.7950310559006213, 442.1583850931678, 41, 1412, 521.0, 541.0, 545.8499999999999, 623.6099999999983, 1.0799969142945307, 11.35921722968214, 0.20914196844530755], "isController": false}, {"data": ["TC_04_Add_To_Basket", 295, 204, 69.15254237288136, 230.82711864406778, 0, 2184, 219.0, 238.2000000000001, 392.1999999999994, 829.5600000000009, 1.0118437164505207, 2.4788228291664804, 0.9479603631661446], "isController": true}, {"data": ["POST Register User", 10, 0, 0.0, 278.3, 225, 565, 247.0, 535.5000000000001, 565.0, 565.0, 0.39558526840460456, 0.5056074211796353, 0.147571848174374], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: preview.owasp-juice.shop:443 failed to respond", 81, 30.916030534351144, 6.357927786499215], "isController": false}, {"data": ["500", 1, 0.3816793893129771, 0.07849293563579278], "isController": false}, {"data": ["500/Internal Server Error", 180, 68.70229007633588, 14.1287284144427], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1274, 262, "500/Internal Server Error", 180, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: preview.owasp-juice.shop:443 failed to respond", 81, "500", 1, "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["POST Login", 319, 23, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: preview.owasp-juice.shop:443 failed to respond", 23, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["POST Add to Basket", 292, 204, "500/Internal Server Error", 180, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: preview.owasp-juice.shop:443 failed to respond", 24, "", "", "", "", "", ""], "isController": false}, {"data": ["GET Search Product", 321, 25, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: preview.owasp-juice.shop:443 failed to respond", 25, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["GET Home Page", 322, 9, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: preview.owasp-juice.shop:443 failed to respond", 9, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["TC_04_Add_To_Basket", 4, 1, "500", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
