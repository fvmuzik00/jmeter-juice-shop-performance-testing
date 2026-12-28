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

    var data = {"OkPercent": 80.51166290443943, "KoPercent": 19.48833709556057};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.8028809704321456, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.9896449704142012, 500, 1500, "TC_01_Home_Page"], "isController": true}, {"data": [0.9503012048192772, 500, 1500, "TC_03_Login"], "isController": true}, {"data": [0.95, 500, 1500, "POST Login"], "isController": false}, {"data": [0.9492537313432836, 500, 1500, "TC_02_Search_Product"], "isController": true}, {"data": [0.28525641025641024, 500, 1500, "POST Add to Basket"], "isController": false}, {"data": [0.9487951807228916, 500, 1500, "GET Search Product"], "isController": false}, {"data": [0.9895522388059701, 500, 1500, "GET Home Page"], "isController": false}, {"data": [0.2898089171974522, 500, 1500, "TC_04_Add_To_Basket"], "isController": true}, {"data": [1.0, 500, 1500, "POST Register User"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1329, 259, 19.48833709556057, 196.0910458991722, 0, 1351, 156.0, 348.0, 355.0, 377.4000000000001, 4.4488929654599865, 22.42713836739186, 1.8084056072705423], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["TC_01_Home_Page", 338, 3, 0.8875739644970414, 296.1301775147929, 0, 1351, 344.0, 359.0, 366.0, 387.44000000000005, 1.128204785858053, 12.00252555254497, 0.22076973273562958], "isController": true}, {"data": ["TC_03_Login", 332, 16, 4.819277108433735, 163.99698795180728, 0, 789, 156.0, 172.7, 349.0, 388.03000000000014, 1.1328042364148794, 1.9787054608756032, 0.32329943948368695], "isController": true}, {"data": ["POST Login", 330, 16, 4.848484848484849, 164.99090909090913, 1, 789, 156.0, 172.90000000000003, 349.0, 388.21, 1.1350425468978944, 1.9946310391572482, 0.3259015096925754], "isController": false}, {"data": ["TC_02_Search_Product", 335, 17, 5.074626865671642, 168.61194029850753, 0, 357, 154.0, 251.0, 256.0, 351.55999999999995, 1.1265275377134516, 5.777095535630216, 0.24041497932737896], "isController": true}, {"data": ["POST Add to Basket", 312, 223, 71.47435897435898, 153.26602564102564, 7, 406, 153.0, 167.0, 182.34999999999997, 334.59000000000026, 1.0815007903275007, 2.7491665597875823, 1.0541220518704417], "isController": false}, {"data": ["GET Search Product", 332, 17, 5.120481927710843, 170.13554216867473, 5, 357, 154.0, 251.0, 256.0, 351.68000000000006, 1.126634383388251, 5.829851086803447, 0.2426104120784029], "isController": false}, {"data": ["GET Home Page", 335, 3, 0.8955223880597015, 298.78208955223886, 35, 1351, 344.0, 359.0, 366.0, 387.55999999999995, 1.121429001827762, 12.037280426921326, 0.22140900022093826], "isController": false}, {"data": ["TC_04_Add_To_Basket", 314, 223, 71.01910828025478, 152.28980891719746, 0, 406, 153.0, 167.0, 182.25, 333.4500000000013, 1.0807461967371101, 2.7297499913953325, 1.046677092655056], "isController": true}, {"data": ["POST Register User", 10, 0, 0.0, 176.19999999999996, 160, 208, 172.0, 207.4, 208.0, 208.0, 0.41116730397598783, 0.5240777003412689, 0.15338467785041732], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: preview.owasp-juice.shop:443 failed to respond", 53, 20.463320463320464, 3.9879608728367195], "isController": false}, {"data": ["500/Internal Server Error", 206, 79.53667953667954, 15.500376222723853], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1329, 259, "500/Internal Server Error", 206, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: preview.owasp-juice.shop:443 failed to respond", 53, "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["POST Login", 330, 16, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: preview.owasp-juice.shop:443 failed to respond", 16, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["POST Add to Basket", 312, 223, "500/Internal Server Error", 206, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: preview.owasp-juice.shop:443 failed to respond", 17, "", "", "", "", "", ""], "isController": false}, {"data": ["GET Search Product", 332, 17, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: preview.owasp-juice.shop:443 failed to respond", 17, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["GET Home Page", 335, 3, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: preview.owasp-juice.shop:443 failed to respond", 3, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
