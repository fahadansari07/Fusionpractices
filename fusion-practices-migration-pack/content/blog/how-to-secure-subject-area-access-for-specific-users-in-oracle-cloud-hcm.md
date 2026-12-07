---
title: "How to secure subject area access for specific users in Oracle Cloud HCM"
slug: "how-to-secure-subject-area-access-for-specific-users-in-oracle-cloud-hcm"
pubDate: "2020-12-02T14:30:53"
updatedDate: "2023-03-09T07:47:31"
author: "admin"
categories: ["how-to", "oracle-hcm"]
tags: []
heroImage: "/wp-content/uploads/2020/12/OTBI-Reporting-Featured-Image.jpg"
seoTitle: "How to secure subject area access for specific users in Oracle Cloud HCM - Fusion Practices"
description: "Oracle OTBI allows users to easily restrict access to sensitive areas using a role-based dashboard with in-built data security"
canonical: "/blog/how-to-secure-subject-area-access-for-specific-users-in-oracle-cloud-hcm/"
draft: false
wpUrl: "/blog/how-to-secure-subject-area-access-for-specific-users-in-oracle-cloud-hcm/"
---
## How to secure subject area access for specific users in Oracle Cloud HCM

## Oracle OTBI allows users to easily restrict access to sensitive areas using a role-based dashboard that rolls out to business units or line managers with in-built data security.

Oracle Cloud ERP has a vast self-service reporting capability but data security is still a concern for CFOs and CTOs. In this blog, we will discuss how access can be restricted based on user roles in Oracle Transactional Business Intelligence (OTBI) for financials, GL or transactional reports. We demonstrate how the access for a few of the subject areas for HR users can be secured by roles, based on their job profile using Oracle HCM Absence Management.

Typically clients face data security issues when BI access is given to all users including HR and payroll users. Ideally HR users should not have access to the payroll data. To avoid that, businesses seek to restrict access for a particular role for a specific subject area. This can be achieved when businesses share the custom roles and the subject areas that need to be restricted for these roles for OTBI reporting.

The method described below allows this to be done at a BI level, even without having an IT security manager level access.

**Step 1**– Person should have BI Admin access and Go to BI Publisher > go to Administration > click on Manage Privileges

![](/wp-content/uploads/2020/12/OTBI-Reporting-1-1024x221.png)

**Step 2**– Now check for Subject Area we want to restrict and click on the role against that. In this case, if access has to be restricted for the first subject area shown in the screen below, then the link adjacent to it has to be clicked. This overrides the access at different level.

![](/wp-content/uploads/2020/12/OTBI-Reporting-2-1024x393.png)

**Step 3**– Click on add button and choose the option for which you need to restrict the subject area. In this case, for restricting it to a specific user, the user needs to be selected as shown below. Other category options available to restrict access are application roles, catalog groups, and all employees.

![](/wp-content/uploads/2020/12/OTBI-Reporting-3-1024x525.png)

**Step 4 –** Search for the person and select permission to be denied, which will override the default setting. This can be done either at the level of application roles or as depicted below.

![](/wp-content/uploads/2020/12/OTBI-Reporting-4-1024x608.png)

![](/wp-content/uploads/2020/12/OTBI-Reporting-5-1024x400.png)

**Step 5 –** Once this is done, the privilege gets overridden for that particular subject area only for a specific user or application roles. We can also verify whether the access is revoked for a specific user/ application roles.

![](/wp-content/uploads/2020/12/OTBI-Reporting-6-1024x115.png)

![](/wp-content/uploads/2020/12/OTBI-Reporting-7.png)

***Author: Nitin is an Oracle HCM Solution Architect***
