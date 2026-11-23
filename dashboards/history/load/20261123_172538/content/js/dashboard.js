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

    var data = {"OkPercent": 79.29656274980016, "KoPercent": 20.70343725019984};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.6793785310734464, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.6037735849056604, 500, 1500, "TC_01_Home_Page"], "isController": true}, {"data": [0.8809523809523809, 500, 1500, "TC_03_Login"], "isController": true}, {"data": [0.8817891373801917, 500, 1500, "POST Login"], "isController": false}, {"data": [0.9098101265822784, 500, 1500, "TC_02_Search_Product"], "isController": true}, {"data": [0.2771929824561403, 500, 1500, "POST Add to Basket"], "isController": false}, {"data": [0.9129746835443038, 500, 1500, "GET Search Product"], "isController": false}, {"data": [0.6041009463722398, 500, 1500, "GET Home Page"], "isController": false}, {"data": [0.2847222222222222, 500, 1500, "TC_04_Add_To_Basket"], "isController": true}, {"data": [0.95, 500, 1500, "POST Register User"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1251, 259, 20.70343725019984, 319.0519584332534, 0, 2425, 234.0, 588.0, 604.0, 804.7600000000011, 4.207842530490881, 21.10740733013064, 1.6621454941019569], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["TC_01_Home_Page", 318, 8, 2.5157232704402515, 498.6918238993711, 0, 2425, 579.0, 607.0, 611.0, 1018.130000000001, 1.0597174086910157, 11.006690533566049, 0.20378680268595042], "isController": true}, {"data": ["TC_03_Login", 315, 24, 7.619047619047619, 257.6952380952382, 0, 1477, 233.0, 272.2000000000013, 587.0, 802.2799999999945, 1.0715051075076791, 1.8767649804492839, 0.29472702025484815], "isController": true}, {"data": ["POST Login", 313, 24, 7.667731629392971, 255.33865814696495, 1, 919, 233.0, 257.0, 584.9000000000001, 620.0, 1.0718003506465046, 1.8892775181743782, 0.29669198816396836], "isController": false}, {"data": ["TC_02_Search_Product", 316, 23, 7.2784810126582276, 270.8829113924047, 10, 2023, 231.5, 408.0, 422.0, 773.81, 1.0668755401901469, 5.640176626352163, 0.22258115618416432], "isController": true}, {"data": ["POST Add to Basket", 285, 203, 71.2280701754386, 237.68421052631575, 13, 1225, 230.0, 247.0, 267.4, 696.2199999999942, 0.9850173674114782, 2.4858727772305462, 0.9503675994089896], "isController": false}, {"data": ["GET Search Product", 316, 23, 7.2784810126582276, 265.20253164556925, 10, 917, 231.0, 408.0, 421.15, 743.0099999999977, 1.0712590684114178, 5.663350719752186, 0.2234956872076073], "isController": false}, {"data": ["GET Home Page", 317, 8, 2.5236593059936907, 494.40063091482654, 4, 1613, 579.0, 607.0, 611.0, 632.4799999999999, 1.0666828183307928, 11.113985979388122, 0.20577335766177743], "isController": false}, {"data": ["TC_04_Add_To_Basket", 288, 203, 70.48611111111111, 239.73263888888883, 0, 1532, 230.0, 247.10000000000002, 273.5000000000001, 1078.1500000000024, 0.9875899718468275, 2.466403080732051, 0.9429241900390577], "isController": true}, {"data": ["POST Register User", 10, 0, 0.0, 348.7, 239, 1200, 254.0, 1108.9000000000003, 1200.0, 1200.0, 0.36241075635124853, 0.46263998115464067, 0.13448836661472113], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: preview.owasp-juice.shop:443 failed to respond", 72, 27.7992277992278, 5.755395683453237], "isController": false}, {"data": ["500", 1, 0.3861003861003861, 0.07993605115907274], "isController": false}, {"data": ["500/Internal Server Error", 185, 71.42857142857143, 14.788169464428456], "isController": false}, {"data": ["The operation lasted too long: It took 1,613 milliseconds, but should not have lasted longer than 1,500 milliseconds.", 1, 0.3861003861003861, 0.07993605115907274], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1251, 259, "500/Internal Server Error", 185, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: preview.owasp-juice.shop:443 failed to respond", 72, "500", 1, "The operation lasted too long: It took 1,613 milliseconds, but should not have lasted longer than 1,500 milliseconds.", 1, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["POST Login", 313, 24, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: preview.owasp-juice.shop:443 failed to respond", 24, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["POST Add to Basket", 285, 203, "500/Internal Server Error", 185, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: preview.owasp-juice.shop:443 failed to respond", 18, "", "", "", "", "", ""], "isController": false}, {"data": ["GET Search Product", 316, 23, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: preview.owasp-juice.shop:443 failed to respond", 23, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["GET Home Page", 317, 8, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: preview.owasp-juice.shop:443 failed to respond", 7, "The operation lasted too long: It took 1,613 milliseconds, but should not have lasted longer than 1,500 milliseconds.", 1, "", "", "", "", "", ""], "isController": false}, {"data": ["TC_04_Add_To_Basket", 4, 1, "500", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
