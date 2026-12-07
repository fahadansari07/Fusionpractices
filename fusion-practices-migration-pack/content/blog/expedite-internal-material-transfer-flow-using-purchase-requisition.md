---
title: "Expedite Internal Material Transfer flow using Purchase Requisition"
slug: "expedite-internal-material-transfer-flow-using-purchase-requisition"
pubDate: "2020-11-04T14:27:05"
updatedDate: "2024-11-18T13:38:53"
author: "admin"
categories: ["blogs", "how-to", "informative"]
tags: ["oracle-procurement-cloud", "oracle-scm"]
heroImage: "/wp-content/uploads/2020/11/IMT-Blog-Featured-Image.png"
seoTitle: "Expedite Internal Material Transfer flow using Purchase Requisition - Fusion Practices"
description: "Using Fusion Supply Chain Material Management for internal material transfer helps meet ad-hoc inventory demand swiftly."
canonical: "/blog/expedite-internal-material-transfer-flow-using-purchase-requisition/"
draft: false
wpUrl: "/blog/expedite-internal-material-transfer-flow-using-purchase-requisition/"
---
[et\_pb\_section fb\_built=”1″ \_builder\_version=”4.16″ background\_image=”/wp-content/uploads/2020/08/cloudtestmate-herobg.jpg” custom\_padding=”50px||21px|||” global\_colors\_info=”{}” theme\_builder\_area=”post\_content”][et\_pb\_row \_builder\_version=”4.16″ global\_colors\_info=”{}” theme\_builder\_area=”post\_content”][et\_pb\_column type=”4\_4″ \_builder\_version=”4.16″ global\_colors\_info=”{}” theme\_builder\_area=”post\_content”][et\_pb\_text \_builder\_version=”4.20.0″ header\_font=”|700|||||||” header\_text\_color=”#ffffff” header\_font\_size=”41px” header\_line\_height=”1.4em” header\_2\_text\_align=”center” header\_2\_text\_color=”#ffffff” header\_2\_font\_size=”40px” hover\_enabled=”0″ global\_colors\_info=”{}” theme\_builder\_area=”post\_content” sticky\_enabled=”0″]

## **Expedite internal material transfer flow using purchase requisition**

[/et\_pb\_text][/et\_pb\_column][/et\_pb\_row][et\_pb\_row \_builder\_version=”4.16″ \_module\_preset=”default” min\_height=”117px” global\_colors\_info=”{}” theme\_builder\_area=”post\_content”][et\_pb\_column type=”4\_4″ \_builder\_version=”4.16″ \_module\_preset=”default” global\_colors\_info=”{}” theme\_builder\_area=”post\_content”][et\_pb\_text \_builder\_version=”4.20.0″ \_module\_preset=”default” text\_letter\_spacing=”1px” hover\_enabled=”0″ global\_colors\_info=”{}” theme\_builder\_area=”post\_content” sticky\_enabled=”0″]

### Routine procurement flows such as negotiation, tracking the supplier to deliver the goods on time are time-consuming processes. Using Oracle Fusion Supply Chain Material Management for internal material transfer helps meet ad-hoc inventory demand swiftly.

[/et\_pb\_text][/et\_pb\_column][/et\_pb\_row][/et\_pb\_section][et\_pb\_section fb\_built=”1″ \_builder\_version=”4.16″ custom\_margin=”-1px|||||” global\_colors\_info=”{}” theme\_builder\_area=”post\_content”][et\_pb\_row \_builder\_version=”4.16″ \_module\_preset=”default” global\_colors\_info=”{}” theme\_builder\_area=”post\_content”][et\_pb\_column type=”4\_4″ \_builder\_version=”4.16″ \_module\_preset=”default” global\_colors\_info=”{}” theme\_builder\_area=”post\_content”][et\_pb\_text \_builder\_version=”4.16″ \_module\_preset=”default” text\_font=”Poppins||||||||” custom\_padding=”0px|||||” global\_colors\_info=”{}” theme\_builder\_area=”post\_content”]

Internal Material Transfer is a transfer request of material within or between the inventory organisation/warehouse.  This is controlled through a Transfer Order, which fulfils the request and is equivalent to IR/ISO flow in Oracle E-Business Suite (Oracle EBS) where an internal sales order is created for delivering goods.

> Transfer Order is a single document to manage source and destination details for material movement. It can also be created automatically from various sources such as planning, back-to-back sales order request, min-max planning, manage item quantity, requisition line, and supply order web service.

Transfer Orders transfer inventory for inter-organisation, intra-organisation, and inter-company flows. You can transfer material either to an inventory destination (inventory incremented at destination and decremented at source location) or to an expense destination (inventory not incremented at destination).

Status can be monitored at various stages for line orders as:

- Order Line Status
- Fulfilment Status
- Interface Status

#### Manual creation of Transfer Order using requisition lines (SSP)

Following modules will be used for this flow:

1. Oracle Procurement Cloud
2. Oracle Inventory Management Cloud
3. Oracle Order Management Cloud

![](/wp-content/uploads/2020/11/Internal-Material-Transfer-Flow.png)

- Create internal requisition with an inventory item and source as inventory
- Select the source organisation and initiate the PR approval
- Transfer Order will be automatically created once PR is approved and the details can be found in the PR line
- Perform pick confirmation in source organisation against transfer order
- Perform ship confirmation in source organisation for same transfer order
- Complete inventory receiving transaction in destination organisation
- Review the requisition and transfer order statuses using report and orchestration process

#### Configuration Steps

1. Select opt-in feature to enable IMT from the Self-Service Procurement page.

![](/wp-content/uploads/2020/11/Picture-1-Internal-Material-Transfer-Flow.png)

2. Select the field value ‘Enable Supply Availability Details for Internal Transfer’ in configure requisitioning business function task.

![](/wp-content/uploads/2020/11/Picture-2-Internal-Material-Transfer-Flow.png)

3. Ensure that the inter-organisation parameter has been set up between source and destination organisations and ‘Transfer Order Required’ is enabled for the same.

![](/wp-content/uploads/2020/11/Picture-3-Internal-Material-Transfer-Flow.png)

4. Item used for creating PR should be assigned to both source and destination organisations with attribute Transfer Order enabled flag as Yes.

![](/wp-content/uploads/2020/11/Picture-4-Internal-Material-Transfer-Flow.png)

5. You need to have required roles in order to perform receiving and shipping related transaction.

6. You must select correct source organisation when creating purchase requisition

![](/wp-content/uploads/2020/11/Picture-5-Internal-Material-Transfer-Flow.png)

#### Seeded Report

You can execute the seeded report—‘print transfer order status report—to review the Transfer Order status detail that displays the data in HTML only. (Tools > Schedule Process)

You must enter either a requisition business unit, source organisation, or destination organisation while initiating the report to get the output.

![](/wp-content/uploads/2020/11/Picture-6-Internal-Material-Transfer-Flow.png)

#### Transfer Order Status Review – Supply Chain Orchestration Process (SCO)

This process is used to determine the creation of a supply order based on the supply request received from different sources such as Supply Planning, Inventory Management, Order Management and Order Promising. It comes with a pre-defined business rule that decides the action to be carried out based on the supply type. It can also be used to check the progress of supply order, identify errors, exceptions and jeopardy, and even resubmit a stuck order.

You need to assign the seeded roles given below and also data access related to inventory organisation, in order to access SCO.

- Supply Chain Controller
- Supply Chain Integration Specialist
- Supply Chain Operations Manager
- Supply Chain Application Administrator
- Supply Chain Planning Application Administrator

![](/wp-content/uploads/2020/11/Picture-7-Internal-Material-Transfer-Flow.png)

You can access the Manage Supply Line task from the task panel available in Supply Orchestration work area to review the progress of Supply Order. Get the data through these steps:

1. Query the Transfer Order
2. Click on Supply Order Number link to queried transfer order
3. Expand the Line in Supply Line Section and select each line to get 360-degree data.
4. The line detail will display tabs such as Orchestration Plan, Execution Document, Buy, Make and Transfer.

The execution detail will show all the documents which are relevant to the selected tracking line.

![](/wp-content/uploads/2020/11/Picture-8-Internal-Material-Transfer-Flow.png) ![](/wp-content/uploads/2020/11/Picture-9-Internal-Material-Transfer-Flow.png) ![](/wp-content/uploads/2020/11/Picture-10-Internal-Material-Transfer-Flow.png)

#### **Benefits of using Internal Material Transfer flow using Purchase Requisition**

1. Improves material sourcing efficiency
2. Expedites material transfer
3. Ad-hoc transfers
4. Easy tracking using system generated transfer order
5. Fast fulfilment to deliver customer order

[/et\_pb\_text][/et\_pb\_column][/et\_pb\_row][/et\_pb\_section]
