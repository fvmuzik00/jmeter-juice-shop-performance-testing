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

    var data = {"OkPercent": 78.81694644284572, "KoPercent": 21.183053557154278};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.672650262202501, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.6050156739811913, 500, 1500, "TC_01_Home_Page"], "isController": true}, {"data": [0.8805732484076433, 500, 1500, "TC_03_Login"], "isController": true}, {"data": [0.8794212218649518, 500, 1500, "POST Login"], "isController": false}, {"data": [0.8911671924290221, 500, 1500, "TC_02_Search_Product"], "isController": true}, {"data": [0.2735191637630662, 500, 1500, "POST Add to Basket"], "isController": false}, {"data": [0.8936507936507937, 500, 1500, "GET Search Product"], "isController": false}, {"data": [0.6053459119496856, 500, 1500, "GET Home Page"], "isController": false}, {"data": [0.2760416666666667, 500, 1500, "TC_04_Add_To_Basket"], "isController": true}, {"data": [1.0, 500, 1500, "POST Register User"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1251, 265, 21.183053557154278, 349.49960031974365, 0, 2986, 243.0, 626.0, 707.0, 1425.4800000000005, 4.207814223824772, 21.012586364672188, 1.6469588735351695], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["TC_01_Home_Page", 319, 11, 3.4482758620689653, 576.9780564263325, 0, 2986, 596.0, 722.0, 1221.0, 1928.8000000000015, 1.0627877689452747, 11.285307136086809, 0.20840864189715946], "isController": true}, {"data": ["TC_03_Login", 314, 23, 7.32484076433121, 267.78343949044586, 0, 1413, 237.0, 304.0, 604.5, 859.5000000000025, 1.0734969333543019, 1.8774110412065559, 0.2971133530710901], "isController": true}, {"data": ["POST Login", 311, 23, 7.395498392282958, 270.36655948553056, 1, 1413, 237.0, 304.6, 604.8, 862.7999999999995, 1.0706896136222015, 1.8905641066799328, 0.2991949171506574], "isController": false}, {"data": ["TC_02_Search_Product", 317, 27, 8.517350157728707, 281.82334384858063, 0, 1652, 238.0, 436.0, 506.7999999999997, 869.7199999999997, 1.0717207710980234, 5.306593993419229, 0.22173442116935893], "isController": true}, {"data": ["POST Add to Basket", 287, 203, 70.73170731707317, 256.233449477352, 4, 1234, 238.0, 277.2, 520.5999999999991, 979.7200000000013, 0.9941769634995029, 2.4694178814591194, 0.9332485782316814], "isController": false}, {"data": ["GET Search Product", 315, 27, 8.571428571428571, 279.11111111111137, 15, 1642, 238.0, 431.80000000000024, 495.59999999999985, 827.5199999999993, 1.0708931248661384, 5.336162568163197, 0.22296993510047697], "isController": false}, {"data": ["GET Home Page", 318, 11, 3.459119496855346, 571.4119496855349, 80, 2508, 596.5, 720.2, 1220.05, 1795.8900000000003, 1.0696122487420285, 11.39348975501507, 0.21040647788122596], "isController": false}, {"data": ["TC_04_Add_To_Basket", 288, 203, 70.48611111111111, 264.6180555555556, 0, 2904, 238.0, 278.1, 556.3000000000005, 1227.77, 0.989850594425904, 2.450134638369428, 0.9259610068035045], "isController": true}, {"data": ["POST Register User", 10, 0, 0.0, 242.99999999999997, 228, 261, 241.5, 260.4, 261.0, 261.0, 0.3788022273570969, 0.48445253608091216, 0.1413109871586045], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: preview.owasp-juice.shop:443 failed to respond", 79, 29.81132075471698, 6.314948041566747], "isController": false}, {"data": ["500", 1, 0.37735849056603776, 0.07993605115907274], "isController": false}, {"data": ["500/Internal Server Error", 177, 66.79245283018868, 14.148681055155876], "isController": false}, {"data": ["The operation lasted too long: It took 1,640 milliseconds, but should not have lasted longer than 1,500 milliseconds.", 1, 0.37735849056603776, 0.07993605115907274], "isController": false}, {"data": ["The operation lasted too long: It took 1,954 milliseconds, but should not have lasted longer than 1,500 milliseconds.", 1, 0.37735849056603776, 0.07993605115907274], "isController": false}, {"data": ["The operation lasted too long: It took 1,642 milliseconds, but should not have lasted longer than 1,500 milliseconds.", 1, 0.37735849056603776, 0.07993605115907274], "isController": false}, {"data": ["The operation lasted too long: It took 2,508 milliseconds, but should not have lasted longer than 1,500 milliseconds.", 1, 0.37735849056603776, 0.07993605115907274], "isController": false}, {"data": ["The operation lasted too long: It took 1,639 milliseconds, but should not have lasted longer than 1,500 milliseconds.", 1, 0.37735849056603776, 0.07993605115907274], "isController": false}, {"data": ["The operation lasted too long: It took 1,828 milliseconds, but should not have lasted longer than 1,500 milliseconds.", 1, 0.37735849056603776, 0.07993605115907274], "isController": false}, {"data": ["The operation lasted too long: It took 1,649 milliseconds, but should not have lasted longer than 1,500 milliseconds.", 1, 0.37735849056603776, 0.07993605115907274], "isController": false}, {"data": ["The operation lasted too long: It took 1,659 milliseconds, but should not have lasted longer than 1,500 milliseconds.", 1, 0.37735849056603776, 0.07993605115907274], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1251, 265, "500/Internal Server Error", 177, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: preview.owasp-juice.shop:443 failed to respond", 79, "500", 1, "The operation lasted too long: It took 1,640 milliseconds, but should not have lasted longer than 1,500 milliseconds.", 1, "The operation lasted too long: It took 1,954 milliseconds, but should not have lasted longer than 1,500 milliseconds.", 1], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["POST Login", 311, 23, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: preview.owasp-juice.shop:443 failed to respond", 23, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["POST Add to Basket", 287, 203, "500/Internal Server Error", 177, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: preview.owasp-juice.shop:443 failed to respond", 26, "", "", "", "", "", ""], "isController": false}, {"data": ["GET Search Product", 315, 27, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: preview.owasp-juice.shop:443 failed to respond", 26, "The operation lasted too long: It took 1,642 milliseconds, but should not have lasted longer than 1,500 milliseconds.", 1, "", "", "", "", "", ""], "isController": false}, {"data": ["GET Home Page", 318, 11, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: preview.owasp-juice.shop:443 failed to respond", 4, "The operation lasted too long: It took 1,640 milliseconds, but should not have lasted longer than 1,500 milliseconds.", 1, "The operation lasted too long: It took 1,954 milliseconds, but should not have lasted longer than 1,500 milliseconds.", 1, "The operation lasted too long: It took 2,508 milliseconds, but should not have lasted longer than 1,500 milliseconds.", 1, "The operation lasted too long: It took 1,639 milliseconds, but should not have lasted longer than 1,500 milliseconds.", 1], "isController": false}, {"data": ["TC_04_Add_To_Basket", 2, 1, "500", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
