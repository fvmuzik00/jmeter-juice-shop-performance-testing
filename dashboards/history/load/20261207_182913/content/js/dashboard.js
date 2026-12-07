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

    var data = {"OkPercent": 79.40251572327044, "KoPercent": 20.59748427672956};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7074910820451843, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.7076923076923077, 500, 1500, "TC_01_Home_Page"], "isController": true}, {"data": [0.8855799373040752, 500, 1500, "TC_03_Login"], "isController": true}, {"data": [0.8867924528301887, 500, 1500, "POST Login"], "isController": false}, {"data": [0.9065420560747663, 500, 1500, "TC_02_Search_Product"], "isController": true}, {"data": [0.2942176870748299, 500, 1500, "POST Add to Basket"], "isController": false}, {"data": [0.9059561128526645, 500, 1500, "GET Search Product"], "isController": false}, {"data": [0.7040498442367601, 500, 1500, "GET Home Page"], "isController": false}, {"data": [0.2989864864864865, 500, 1500, "TC_04_Add_To_Basket"], "isController": true}, {"data": [0.95, 500, 1500, "POST Register User"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1272, 262, 20.59748427672956, 273.1635220125788, 0, 1619, 209.0, 512.0, 523.0, 537.0, 4.274839945556283, 21.571524066979215, 1.660705977676396], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["TC_01_Home_Page", 325, 7, 2.1538461538461537, 422.91384615384624, 0, 1619, 503.0, 526.0, 533.0, 552.74, 1.0880336386523113, 11.390136378739488, 0.21008726448256468], "isController": true}, {"data": ["TC_03_Login", 319, 21, 6.58307210031348, 235.24764890282125, 0, 1304, 209.0, 500.0, 518.0, 536.0, 1.0894659909017637, 1.9153270777977762, 0.3060821242623052], "isController": true}, {"data": ["POST Login", 318, 21, 6.60377358490566, 232.52830188679238, 1, 541, 209.0, 497.30000000000007, 518.0, 535.81, 1.0954789103085254, 1.9319543264096541, 0.30873927020607406], "isController": false}, {"data": ["TC_02_Search_Product", 321, 27, 8.411214953271028, 229.76323987538947, 0, 534, 208.0, 360.0, 366.0, 511.0, 1.0855633600384174, 5.810332043733661, 0.22410484352331256], "isController": true}, {"data": ["POST Add to Basket", 294, 207, 70.40816326530613, 198.80952380952377, 4, 531, 205.0, 219.0, 229.25, 486.45000000000033, 1.0270096552880519, 2.525567851846871, 0.9483266936489584], "isController": false}, {"data": ["GET Search Product", 319, 27, 8.463949843260188, 231.20376175548597, 6, 534, 208.0, 360.0, 366.0, 511.0, 1.0909376934362485, 5.875706202613463, 0.22662632861847617], "isController": false}, {"data": ["GET Home Page", 321, 7, 2.1806853582554515, 428.183800623053, 11, 1619, 503.0, 526.0, 533.0, 552.78, 1.0796448271222925, 11.443156521172474, 0.21106520331629222], "isController": false}, {"data": ["TC_04_Add_To_Basket", 296, 207, 69.93243243243244, 197.4662162162162, 0, 531, 205.0, 219.0, 229.14999999999998, 485.8699999999992, 1.0234919054238156, 2.4999109901333303, 0.9386927862406035], "isController": true}, {"data": ["POST Register User", 10, 0, 0.0, 256.5, 218, 520, 227.0, 492.0000000000001, 520.0, 520.0, 0.4137189193661826, 0.5286632871002441, 0.15433654999793142], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: preview.owasp-juice.shop:443 failed to respond", 85, 32.44274809160305, 6.682389937106918], "isController": false}, {"data": ["The operation lasted too long: It took 1,619 milliseconds, but should not have lasted longer than 1,500 milliseconds.", 1, 0.3816793893129771, 0.07861635220125786], "isController": false}, {"data": ["500/Internal Server Error", 176, 67.17557251908397, 13.836477987421384], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1272, 262, "500/Internal Server Error", 176, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: preview.owasp-juice.shop:443 failed to respond", 85, "The operation lasted too long: It took 1,619 milliseconds, but should not have lasted longer than 1,500 milliseconds.", 1, "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["POST Login", 318, 21, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: preview.owasp-juice.shop:443 failed to respond", 21, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["POST Add to Basket", 294, 207, "500/Internal Server Error", 176, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: preview.owasp-juice.shop:443 failed to respond", 31, "", "", "", "", "", ""], "isController": false}, {"data": ["GET Search Product", 319, 27, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: preview.owasp-juice.shop:443 failed to respond", 27, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["GET Home Page", 321, 7, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: preview.owasp-juice.shop:443 failed to respond", 6, "The operation lasted too long: It took 1,619 milliseconds, but should not have lasted longer than 1,500 milliseconds.", 1, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
