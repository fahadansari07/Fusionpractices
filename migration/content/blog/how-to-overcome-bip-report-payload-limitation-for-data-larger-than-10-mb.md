---
title: "How to overcome BIP Report Payload limitation for data larger than 10 MB "
slug: "how-to-overcome-bip-report-payload-limitation-for-data-larger-than-10-mb"
pubDate: "2022-07-21T17:42:00"
updatedDate: "2024-11-18T12:54:06"
author: "admin"
categories: ["blogs", "blogs-business-users"]
tags: ["oracle-cloud", "oracle-cloud-erp"]
heroImage: "/wp-content/uploads/2022/07/How-to-call-BIP-Report-12.jpg"
seoTitle: "How to overcome BIP Report Payload limitation for data larger than 10 MB - Fusion Practices"
description: "Learn how to overcome the BIP (BI Publisher) report payload limitation for data larger than 10 MB in Oracle Cloud. This guide covers strategies for managing large report outputs, such as breaking reports into smaller chunks, optimizing data retrieval, using data streaming, and configuring BIP settings to handle large payloads effectively. Improve performance and avoid timeouts when generating large reports in Oracle Cloud environments."
canonical: "/blog/how-to-overcome-bip-report-payload-limitation-for-data-larger-than-10-mb/"
draft: false
wpUrl: "/blog/how-to-overcome-bip-report-payload-limitation-for-data-larger-than-10-mb/"
---
This blog covers the size payload limitation while calling BIP report from Oracle Integration cloud. When you’re calling BIP report via Public Report Service, you will not be able to download Payload more than 10 MB of size. [Click Here](https://docs.oracle.com/en/cloud/paas/integration-cloud/soap-adapter/oracle-soap-adapter-capabilities.html)

Let’s understand the above with a Business Scenario:

 You have a large government council, and they are posting data from different modules like GL, AP, AR, Payroll to SLA (Subledger Accounting). Millions of journal lines are being posted every day and some of the information including the Chart of Accounts must be sent across Third-party supplier for their reconciliation. As a part of the activity, we need to fetch all the million lines from SLA tables to supply back to Third-party Systems. In this scenario, your data volume is far higher than 10 MB and you will often see payload limitation errors.

**There are couple of options which you can use to overcome this limitation:**

1. Create ESS Job which will burst your output to SFTP location and read data from SFTP in segment from your Integration.

1. Use Content Manager (UCM) as a delivery option for your BIP output and read data in chunk from UCM using ReportFileID.

In this article we’re going to use second option as it’s quite easy to implement and manage.

**Prerequisite:**

1. Please refer my earlier blog which will describe **[“How to call BIP report in Oracle Integration Cloud”](https://fusionpractices.com/blog/how-to-call-bip-report-in-oracle-integration-cloud/).**

![](/wp-content/uploads/2022/07/image-6-1024x467.png)

1. **Update BIP Report Mapping**

Update BIP Report Mapping and provide sizeOfDataChunkDownload as 0 instead of -1.

If you’re passing sizeOfDataChunkDownload as -1 it will return all the data back to the client, to avoid this scenario pass 0 instead of -1 it will generate the output file in UCM server and will return the report ID to fetch data in chunks.

![](/wp-content/uploads/2022/07/image-17-1024x425.png)

callBIPReport response will return **Report File ID** using which you can download data in chunk from UCM.

Assign reportFileID to some variable for future use and create two more variable

1. **BeginIndex** with value **0**

1. **ReportDownloadDataChunk** with value **‘’(blank String).**

1. **reportFileID :** callBIPReport à runReportResponse à reportFileID

![](/wp-content/uploads/2022/07/image-18-1024x432.png)
![](/wp-content/uploads/2022/07/image-14-1024x433.png)

Now you have assigned all the parameters with appropriate value.

In next step we will call **downloadReportDataChunk** operation from **PublicReportWSSService** to download data in chunk.

1. Call **downloadReportDataChunk** Operation

We need to call this operation until there is no data remaining to fetch. To implement this logic, we need to call this operation into the while loop, which will execute until begin index is -1.

- Implement While loop in Integration

![](/wp-content/uploads/2022/07/image-5.png)
![](/wp-content/uploads/2022/07/image-16.png)

Once you click on Create button, it will open mapping page where you need to provide exit criteria for While loop in New Condition section.

Condition : **BeginIndex != -1**

**Note: You have defined BeginIndex in Step 1.**

![](/wp-content/uploads/2022/07/image-8-1024x394.png)

Click on Validate and Save your Integration.

- Call **downloadReportDataChunk** operation in Loop.

Invoke BIP Report Connection created in [“How to call BIP report in Oracle Integration Cloud”](//Link) **Step 1.**

![](/wp-content/uploads/2022/07/image-12-1024x397.png)

- It will open on wizard. Enter the operation name, select **Next.** From the next screen select Operation : **downloadReportDataChunk,** select **Next**. From the Next screen **Configure Headers (Non-Mandatory)** and finish the wizard.

![](/wp-content/uploads/2022/07/image-11.png)

- Open the mapper and map the request parameters.

![](/wp-content/uploads/2022/07/image-10-1024x426.png)

- **fileID:** Report File ID generated by runReport operation.

- **BeginIndex:** It defines from where to start reading. Ideally it should be from 0.
- **Size:** It defines the size of data chunk to be downloaded in single call. It takes value in **Kilo Bytes.**

- **downloadReportDataChunk** operation will return reportDataOffSet and reportDataChunk.

**reportDataOffSet :** It will define the last index fetched from BIP report data

**reportDataChunk:** It fetches the report data in encoded format

- Assign Report Data and Report Offset to variable.

While assigning Report Data chunk use concat function to append the data in ReportDownloadDataChunk parameter created in Step 1 and set Begin Index as reportDataOffSet.

![](/wp-content/uploads/2022/07/image-9-1024x367.png)

- Every time **While** loop iterate it will check for BeginIndex, if there is no data to be fetch, downloadReportDataChunk operation will return reportDataOffSet as **-1** which will satisfy loop condition and it will end the iteration.

- Now you have a final data in **ReportDownloadDataChunk** variable in encoded format. To decode the, create assign activity, add variable and use **decodeBase64** function.

![](/wp-content/uploads/2022/07/image-7-1024x386.png)
![](/wp-content/uploads/2022/07/image-13-1024x291.png)

- Click validate and save your integration. Now you can activate and test your integration.   
  This is how your Integration flow will look alike.

![](/wp-content/uploads/2022/07/image-15-1024x152.png)
