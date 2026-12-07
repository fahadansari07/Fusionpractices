---
title: "An Introduction to Absence Plan Carryover Feature In Oracle HCM Cloud Application"
slug: "an-introduction-to-absence-plan-carryover-feature-in-oracle-hcm-cloud-application"
pubDate: "2020-12-21T10:46:13"
updatedDate: "2023-03-09T07:25:32"
author: "admin"
categories: ["informative", "oracle-hcm"]
tags: []
heroImage: "/wp-content/uploads/2020/12/18959.jpg"
seoTitle: "An Introduction to Absence Plan Carryover Feature In Oracle HCM Cloud Application - Fusion Practices"
description: "In Oracle HCM Cloud, Carryover can be described as the accrual value which can be carried forward (taken ahead) to the next plan term."
canonical: "/blog/an-introduction-to-absence-plan-carryover-feature-in-oracle-hcm-cloud-application/"
draft: false
wpUrl: "/blog/an-introduction-to-absence-plan-carryover-feature-in-oracle-hcm-cloud-application/"
---
## An introduction to Absence Plan Carryover feature In Oracle HCM Cloud Application

## In this blog, we demonstrate how to create a simple Absence Accrual Plan.

In Oracle HCM Cloud Absence Management there is a concept of carryover, applicable for accrual plans. Carryover in its simplest terms can be described as the accrual value which can be carried forward (taken ahead) to the next plan term.

Consider the following plan setup:

**Plan Term: Calendar Year**

**Accrual Rate: 2 Days per month**

**Accrual Frequency: Monthly**

**Carryover: 5 Days**

In this case, if the employee got enrolled in the plan on 01/01/2020, assuming he/she has **not availed of any absence leaves throughout the year,** the balance value as on 01/01/2021:

Before Accrual Run for Jan 2021 will be: Total Accrued Value for 2020 – Forfeiture Value + Carryover

= (2 \* 12) – (2\*12) + 5

= 5

After Accrual Run for Jan 2021 = Carried Over Value  + Accrued Value for Jan 2021

= 5 + 2

= 7 days

If one has a complex logic for carryover formula, one may even write a fast formula to achieve the same.

In this post, we will create and demonstrate a simple Absence Accrual plan.

**Configuration Steps:**

- Creating a custom carryover fast formula
- Create custom accrual plan
- Attach custom carryover fast formula to accrual plan
- Run schedule process to enroll employee into plan
- Run schedule process for accrual calculation
- Verification

## To know more about Fusion Practices’ Oracle Implementation Services

[Click Here](https://fusionpractices.com/oracle-cloud-implementation/)

**Creating Custom Carryover Formula**

In this example, we will create a very simple carryover formula wherein all employees who belong to a specific business unit (‘US2 Business Unit’ in this case) will get a carryover value of 3 days, and everyone else will get a carryover value of 2 days.

![](/wp-content/uploads/2020/12/Absence-Plan-Carryover-Image0.png)

![](/wp-content/uploads/2020/12/Absence-Plan-Carryover-Image1-1024x450.jpg)

Creating Custom Accrual Plan

A new Accrual plan will be created and it will have the following details:

|  |  |
| --- | --- |
| Plan Attributes | |
| Plan | Demo Earned Leave |
| Legislative Data Group | US Legislative Data Group |
| Status | Active |
| Type | Calendar Year |
| Start Month | 01 |
| Start Day | 1 |

![](/wp-content/uploads/2020/12/Absence-Plan-Carryover-Image2-1024x630.jpg)

|  |  |
| --- | --- |
| Participation | |
| Enrollment Start Date | As of Event |
| Enrollment End Date | As of Event |

![](/wp-content/uploads/2020/12/Absence-Plan-Carryover-Image3.jpg)

|  |  |
| --- | --- |
| Accruals | |
| Accrual Definition | Matrix |
| Payment Percentage | 100% |
| Accrual Method | Incremental |
| Accrual Proration Rule | None |
| Partial Accrual Period Formula |  |
| Vesting Rule | None |
| Balance Frequency Source |  |
| Repeating Period | Monthly Accrual Processing Period |
| Ceiling Rule | None |
| Annual Accrual Limit Rule | None |
| Carryover Limit Rule | Formula |
| Carryover Formula | TEST\_EARNED\_LEAVE\_CRRYOVR |
| Carryover Proration Rule | None |
| Accrual Matrix | Sequence: 10  Expression: 1=1  Accrual Rate: 1  Accrual Formula: |

![](/wp-content/uploads/2020/12/Absence-Plan-Carryover-Image4.jpg)

|  |  |
| --- | --- |
| Entries and Balances | |
| Enable Adjustments | Checked |
| Adjustment Reasons | Clerical Error; Compensatory |

![](/wp-content/uploads/2020/12/Absence-Plan-Carryover-Image5-1024x507.jpg)

Attach Custom Carryover Formula to Plan

The custom carryover formula ‘TEST\_EARNED\_LEAVE\_CRRYOVR’ has been attached to ‘Demo Earned Leave’, Accruals tab under ‘Year End Processing’ section for the field ‘Carryover Formula’.

**Run Schedule Process to Enroll Employee into Absence Plan**

Notice that the ‘Enrollment Start Rule’ is ‘As of Event’ which means that all new hires will automatically get enrolled in the plan.

For example, we hired an employee (Employee# 4772) and we could see that the plan ‘Demo Earned Leave’ appears in the list of Active Plans for the employee.

![](/wp-content/uploads/2020/12/Absence-Plan-Carryover-Image6-1024x493.jpg)

All existing employees (individuals who were in system prior to configuration of new plan) need to be enrolled explicitly by running ‘Update Accrual Plan Enrollments’. The ‘Effective Date’ passed will be the date from which the employee will get enrolled into the plan.

![](/wp-content/uploads/2020/12/Absence-Plan-Carryover-Image7-1024x394.jpg)

**Run Schedule Process for Accrual Calculation**

Once the employee is enrolled in the plan another process ‘Calculate Accruals and Balances’ needs to be run to ensure balances are calculated.

We will run this process for Employee Number 40 using an effective date of 31-01-2005

![](/wp-content/uploads/2020/12/Absence-Plan-Carryover-Image8-1024x327.jpg)

We will also run the process for Employee Number 4772 using effective date as 31-01-2019

![](/wp-content/uploads/2020/12/Absence-Plan-Carryover-Image9-1024x321.jpg)

**Verification**

We will now try to verify results for these two employees. Some of the basic details are mentioned in table

|  |  |  |
| --- | --- | --- |
|  | Emp# 40 | Emp# 4772 |
| Employee Hire Date | 12/31/04 | 1/1/18 |
| Business Unit | US1 Business Unit | US2 Business Unit |
| Last Accrual Run Date | 1/31/19 | 1/31/19 |
| Carryover Value as on 1/1/19 | 2 | 3 |

![](/wp-content/uploads/2020/12/Absence-Plan-Carryover-Image10.jpg)

The carryover feature is just one example of the flexibility offered in Oracle HCM Cloud Absence Management, a module that allows organisations to track absences for their entire workforce one global, unified system.
