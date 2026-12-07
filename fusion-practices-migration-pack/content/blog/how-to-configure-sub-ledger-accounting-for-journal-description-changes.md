---
title: "How to configure Sub Ledger Accounting for Journal Description Changes"
slug: "how-to-configure-sub-ledger-accounting-for-journal-description-changes"
pubDate: "2020-09-29T11:20:59"
updatedDate: "2023-03-09T07:48:40"
author: "admin"
categories: ["how-to", "informative"]
tags: ["journal-entries", "oracle-cloud-general-ledger", "oracle-cloud-gl", "sla"]
heroImage: "/wp-content/uploads/2020/07/mssbgimg.jpg"
seoTitle: "How to configure Sub Ledger Accounting for Journal Description Changes - Fusion Practices"
description: "Oracle Cloud General Ledger, if configured correctly, allows accountants to identify payroll entries through meaningful descriptions in Journal Lines"
canonical: "/blog/how-to-configure-sub-ledger-accounting-for-journal-description-changes/"
draft: false
wpUrl: "/blog/how-to-configure-sub-ledger-accounting-for-journal-description-changes/"
---
[et\_pb\_section fb\_built=”1″ \_builder\_version=”4.16″ background\_image=”/wp-content/uploads/2020/08/cloudtestmate-herobg.jpg” custom\_padding=”50px||21px|||” global\_colors\_info=”{}” theme\_builder\_area=”post\_content”][et\_pb\_row \_builder\_version=”4.20.0″ hover\_enabled=”0″ global\_colors\_info=”{}” theme\_builder\_area=”post\_content” sticky\_enabled=”0″][et\_pb\_column type=”4\_4″ \_builder\_version=”4.16″ global\_colors\_info=”{}” theme\_builder\_area=”post\_content”][et\_pb\_text \_builder\_version=”4.20.0″ header\_font=”|700|||||||” header\_text\_color=”#ffffff” header\_font\_size=”41px” header\_line\_height=”1.4em” header\_2\_text\_align=”center” header\_2\_text\_color=”#ffffff” header\_2\_font\_size=”40px” hover\_enabled=”0″ global\_colors\_info=”{}” theme\_builder\_area=”post\_content” sticky\_enabled=”0″]

## How to configure Sub Ledger Accounting for Journal Description Changes

[/et\_pb\_text][/et\_pb\_column][/et\_pb\_row][et\_pb\_row \_builder\_version=”4.16″ \_module\_preset=”default” min\_height=”117px” global\_colors\_info=”{}” theme\_builder\_area=”post\_content”][et\_pb\_column type=”4\_4″ \_builder\_version=”4.16″ \_module\_preset=”default” global\_colors\_info=”{}” theme\_builder\_area=”post\_content”][et\_pb\_text \_builder\_version=”4.16″ \_module\_preset=”default” text\_letter\_spacing=”1px” global\_colors\_info=”{}” theme\_builder\_area=”post\_content”]

### Oracle Cloud General Ledger, if configured correctly, allows accountants to identify payroll entries through meaningful descriptions in the journal lines.

[/et\_pb\_text][/et\_pb\_column][/et\_pb\_row][/et\_pb\_section][et\_pb\_section fb\_built=”1″ \_builder\_version=”4.16″ global\_colors\_info=”{}” theme\_builder\_area=”post\_content”][et\_pb\_row \_builder\_version=”4.16″ min\_height=”1675px” custom\_margin=”0px|auto||auto|false|false” custom\_padding=”0px|||||” global\_colors\_info=”{}” theme\_builder\_area=”post\_content”][et\_pb\_column type=”4\_4″ \_builder\_version=”4.16″ global\_colors\_info=”{}” theme\_builder\_area=”post\_content”][et\_pb\_text \_builder\_version=”4.16″ text\_text\_color=”#000000″ header\_letter\_spacing=”2px” header\_line\_height=”1.1em” custom\_margin=”-26px|||||” custom\_padding=”37px|||||” global\_colors\_info=”{}” theme\_builder\_area=”post\_content”]

When accounting details flow from the sub ledger (Oracle Payroll) to General Ledger, it results in journals getting created in Oracle Cloud GL. Hence financial users often request a feature that helps them identify payroll entries by their element names and accounting date allowing for meaningful descriptions in the journal lines.

![](/wp-content/uploads/2020/09/Picture-1.png)

**Requirement:** Add the description on journal lines created for entries coming from Payroll to SLA and finally to GL. By default, the system has a few Oracle-provided templates which are used in Sub Ledger Accounting (SLA) while sending data to the Journal Ledger. For any custom requirement, we can always make a copy of the existing seeded configuration and attach the custom object to fulfill the requirement.

**![Oracle Cloud General Ledger Configuration](/wp-content/uploads/2020/09/SLA-Configuration-for-Journal-Description-Changes-2-1.png)**

**Step 1**– Check the Sub ledger Accounting Method set at the GL Primary Ledger. Go to *Setup and Maintenance > Financial > General Ledger > Specify Ledger Option*.

Ensure that you select the scope by selecting the primary ledger.

![](/wp-content/uploads/2020/09/Picture-2.png)

Post clicking on the highlighted task, we can check the accounting method attached at the sub ledger section.

**Step 2** – To customise the SLA configuration, we have to copy the accounting method by copying the one we got from step 1.

To copy that setup go to *Implementation Project > Workforce Deployment > Define Payroll > Define Payroll Costing > Define Subledger Accounting Rules > Define Subledger Accounting Methods > Manage Accounting Methods*

Choose the seeded one and click on copy and give custom name and go to the application, which needs to be customised. In this case we are doing for Payroll.

Once we create the custom accounting method, go to the GL Ledger and change the accounting method by choosing it one from list of values (LOV).

![](/wp-content/uploads/2020/09/Picture-3.png)

In the above screenshot we can check the event class and rule set attached to it. Copy the rule set in the place we want to use the custom rule set. In this case we want it for all the journals created by the Payroll Run.

**Step 3** – To create custom rule set go to to *Implementation Project > Workforce Deployment > Define Payroll > Define Payroll Costing > Define Sub ledger Accounting Rules > Define Sub ledger Accounting Methods > Manage Sub ledger Journal Entry Rule Sets*

We can select the seeded Rule Set and make a copy of it. Double check the event class before copying the seeded rule set assigned to event class.

Once the custom rule set has been created, go to accounting method shown in screenshot 2 and replace the seeded with custom rule set in place of seeded.

![](/wp-content/uploads/2020/09/Picture-4.png)

Copy the seeded line description rule that needs to be customised to get the custom description needed for the journal lines.

**Step 4** – To create custom description go to *Implementation Project > Workforce Deployment > Define Payroll > Define Payroll Costing > Define Sub ledger Accounting Rules > Define Sub ledger Accounting Methods > Manage Description Rules*

*![](/wp-content/uploads/2020/09/Picture-5png.png)*

Create a copy of the existing description rules. A description can be created using static and dynamic values by clicking on the source button. In this document we are using **Payroll Element Name** and **Accounting Date** to prepare the description.

![](/wp-content/uploads/2020/09/Picture-6.png)

Once custom description has been created, it needs to be attached to the rule set by selecting the custom description from LOV.

**Step 5 –** Finally, change the setting at the SLA Accounting Option. It could be done by going to *Implementation Project > Workforce Deployment > Define Payroll > Define Payroll Costing > Define Sub ledger Accounting Rules > Define Sub ledger Accounting Methods > Manage Sub ledger Accounting Options*

*![](/wp-content/uploads/2020/09/Picture-7.png)*

One of the group options has to be chosen for the customisation to work.

1. *Group by General Ledger Date*
2. *Group by General Ledger Period*

*![](/wp-content/uploads/2020/09/Picture-8.png)*

**Step 6**– Once the above steps are completed, it is essential to validate the configuration since the status of all objects becomes incomplete while doing the changes. To validate we can run the process from *Implementation Project > Workforce Deployment > Define Payroll > Define Payroll Costing > Define Sub ledger Accounting Rules > Define Sub ledger Accounting Methods >* *Activate Sub ledger Journal Entry Rule Set Assignments*

Once this process is completed normally, the configuration is complete. we are done with the configuration, now do the transaction and transfer the entries from Payroll to GL; description will populate the journal lines.

![](/wp-content/uploads/2020/09/Picture-9.png)

[/et\_pb\_text][/et\_pb\_column][/et\_pb\_row][et\_pb\_row \_builder\_version=”4.16″ \_module\_preset=”default” global\_colors\_info=”{}” theme\_builder\_area=”post\_content”][et\_pb\_column type=”4\_4″ \_builder\_version=”4.16″ \_module\_preset=”default” global\_colors\_info=”{}” theme\_builder\_area=”post\_content”][et\_pb\_blurb alt=”Muskan Dhingra” icon\_alignment=”left” content\_max\_width=”1100px” disabled\_on=”off|off|off” \_builder\_version=”4.20.0″ \_module\_preset=”default” header\_font=”||on||||||” header\_text\_align=”center” header\_line\_height=”1.2em” body\_font=”||on||||||” body\_text\_align=”center” custom\_padding=”||0px|||” hover\_enabled=”0″ global\_colors\_info=”{}” theme\_builder\_area=”post\_content” sticky\_enabled=”0″]

***Author: Nitin is an Oracle HCM Solution Architect***

[/et\_pb\_blurb][/et\_pb\_column][/et\_pb\_row][/et\_pb\_section]
