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

    var data = {"OkPercent": 79.4478527607362, "KoPercent": 20.552147239263803};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7914572864321608, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.9863636363636363, 500, 1500, "TC_01_Home_Page"], "isController": true}, {"data": [0.9525993883792049, 500, 1500, "TC_03_Login"], "isController": true}, {"data": [0.953416149068323, 500, 1500, "POST Login"], "isController": false}, {"data": [0.9287878787878788, 500, 1500, "TC_02_Search_Product"], "isController": true}, {"data": [0.2573770491803279, 500, 1500, "POST Add to Basket"], "isController": false}, {"data": [0.9281345565749235, 500, 1500, "GET Search Product"], "isController": false}, {"data": [0.9863636363636363, 500, 1500, "GET Home Page"], "isController": false}, {"data": [0.25980392156862747, 500, 1500, "TC_04_Add_To_Basket"], "isController": true}, {"data": [1.0, 500, 1500, "POST Register User"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1304, 268, 20.552147239263803, 204.04907975460117, 0, 1445, 158.0, 359.5, 363.75, 385.95000000000005, 4.3886662022219305, 22.057549078009888, 1.7957004785800106], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["TC_01_Home_Page", 330, 4, 1.2121212121212122, 311.4939393939395, 12, 1050, 356.5, 364.0, 372.45, 415.69999999999993, 1.10977340444851, 11.820965280066451, 0.2162665667310111], "isController": true}, {"data": ["TC_03_Login", 327, 15, 4.587155963302752, 173.94801223241586, 0, 1445, 160.0, 175.2, 366.0, 410.3599999999989, 1.116978760324368, 1.9316959588938152, 0.31439378817198055], "isController": true}, {"data": ["POST Login", 322, 15, 4.658385093167702, 172.65527950310556, 1, 492, 160.0, 174.09999999999997, 366.0, 382.77, 1.1042334665043467, 1.9393073464103838, 0.31563258196018584], "isController": false}, {"data": ["TC_02_Search_Product", 330, 23, 6.96969696969697, 167.01818181818192, 0, 555, 153.0, 254.0, 256.0, 361.38, 1.1172881723196935, 5.785527251039417, 0.23158468917381617], "isController": true}, {"data": ["POST Add to Basket", 305, 226, 74.09836065573771, 160.65245901639335, 32, 583, 155.0, 170.0, 183.7, 384.03999999999996, 1.0627622060852717, 2.6135606606373787, 1.0620476182802068], "isController": false}, {"data": ["GET Search Product", 327, 23, 7.033639143730887, 168.55045871559642, 5, 555, 153.0, 254.2, 256.0, 361.43999999999994, 1.114659994614181, 5.82487143168191, 0.23315956894700424], "isController": false}, {"data": ["GET Home Page", 330, 4, 1.2121212121212122, 311.4939393939395, 12, 1050, 356.5, 364.0, 372.45, 415.69999999999993, 1.1133227623899329, 11.858771950170372, 0.2169582461792787], "isController": false}, {"data": ["TC_04_Add_To_Basket", 306, 226, 73.85620915032679, 160.12745098039207, 0, 583, 155.0, 170.0, 183.64999999999998, 383.8800000000001, 1.0553907705042422, 2.58695091010209, 1.0512344687694006], "isController": true}, {"data": ["POST Register User", 10, 0, 0.0, 213.2, 161, 408, 169.0, 404.20000000000005, 408.0, 408.0, 0.4361098996947231, 0.5562530663977322, 0.16183765808983863], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["400/Bad Request", 22, 8.208955223880597, 1.687116564417178], "isController": false}, {"data": ["Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: preview.owasp-juice.shop:443 failed to respond", 52, 19.402985074626866, 3.9877300613496933], "isController": false}, {"data": ["500/Internal Server Error", 194, 72.38805970149254, 14.877300613496933], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1304, 268, "500/Internal Server Error", 194, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: preview.owasp-juice.shop:443 failed to respond", 52, "400/Bad Request", 22, "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["POST Login", 322, 15, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: preview.owasp-juice.shop:443 failed to respond", 15, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["POST Add to Basket", 305, 226, "500/Internal Server Error", 194, "400/Bad Request", 22, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: preview.owasp-juice.shop:443 failed to respond", 10, "", "", "", ""], "isController": false}, {"data": ["GET Search Product", 327, 23, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: preview.owasp-juice.shop:443 failed to respond", 23, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["GET Home Page", 330, 4, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: preview.owasp-juice.shop:443 failed to respond", 4, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
