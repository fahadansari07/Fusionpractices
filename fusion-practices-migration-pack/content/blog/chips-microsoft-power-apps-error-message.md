---
title: "Customising Success and Error Messages in Power Apps"
slug: "chips-microsoft-power-apps-error-message"
pubDate: "2022-05-30T03:16:54"
updatedDate: "2024-11-18T13:14:13"
author: "admin"
categories: ["blogs", "knowledge-articles"]
tags: ["microsoft-power-platform", "power-apps", "stock-developer", "vue-js", "vuetify"]
heroImage: "/wp-content/uploads/2022/05/Microsoft-Power-Platform-Chips-Power-Apps-UI-Success-and-Error-Message-Power-Automate-Power-BI-Power-Virtual-Agents.jpg"
seoTitle: "Customising Success and Error Messages in Power Apps - Fusion Practices"
description: "Learn how to troubleshoot CHIPS error messages in Microsoft Power Apps. This guide explores common causes of the CHIPS error, such as issues with data connections, permissions, or app configurations. Discover step-by-step solutions to resolve the error, ensure smooth app functionality, and improve the overall user experience in Power Apps."
canonical: "/blog/chips-microsoft-power-apps-error-message/"
draft: false
wpUrl: "/blog/chips-microsoft-power-apps-error-message/"
---
> ***Author: Rahul, Consultant at Fusion Practices***

Being a full stack developer is not an easy task! It has been over four years now, and front end still dazzles me, like it did when I first entered the field. As a result of my work, I was working on Microsoft Power Platform which has the following four tools:

1. Power Apps

1. Power Automate

1. Power BI

1. Power Virtual agents

This blog will specifically deal with Power Apps. It is a low code/no code solution to design and develop web apps. Though many properties are available as an in-built solution, there is a lot of scope for having many UI functionalities as a default within the system. One of them being **Error chips**. The last framework I worked on was Vuetify, which is Google material framework for Vue.js. It has a concept of chips, which are small boxes that can be positioned anywhere on the screen. They can either disappear after a certain time or can be removed manually by clicking on the cancel icon of box.

However, many times, the problem that arises is that the boxes were too inconspicuous. There is a need for a more prominent way of displaying error message or success message boxes rather than the built-in **Notify** method which displays a full length, yet a very light notification box at the top of the screen:

Notify () – Vanilla notification that is grey in colour, signifies info segment of messages.

![Microsoft Power Platform - Chips Power Apps UI - Success and Error Message - Power Automate- Power BI - Power Virtual Agents](/wp-content/uploads/2022/05/Chips-1.png)

Notify (“Success Message”, Success) – Notifications specifically for success messages that should appear after successful completion of an operation, say Update, Add, or return of 200 status code from an API response.

![Microsoft Power Platform - Chips Power Apps UI - Success and Error Message - Power Automate- Power BI - Power Virtual Agents](/wp-content/uploads/2022/05/Chips-2.png)

Notify (“This is a standard notification”, Error) – Notifications for displaying error messages like an operation not being completed successful, an API being down and returning status code 500.

![Microsoft Power Platform - Chips Power Apps UI - Success and Error Message - Power Automate- Power BI - Power Virtual Agents](/wp-content/uploads/2022/05/Chips-3.png)

The problem that arises with these notifications is that the user has no control over them, nor can they decide the duration they appear on screen. Moreover, the minimalist nature of their appearance does not pass for an appealing or attention-grabbing UI.

Hence, I thought of building a reusable component to tackle this and in the journey create a component for everyone to use it.

## Following are the steps to create a component in PowerApps for error chips:

**Step 1:** Go to make.powerapps.com and open any of your app in edit mode. I ask this because creating error chips supplements if you have an operation to perform on data, which can either pass or fail for us to display an error message: (please look for the yellow highlighter)

![Microsoft Power Platform - Chips Power Apps UI - Success and Error Message - Power Automate- Power BI - Power Virtual Agents](/wp-content/uploads/2022/05/Chips-4-edited.png)

**Step 2:** What opens is your canvas app. Now to go over to the Components section in the tree view

![Microsoft Power Platform - Chips Power Apps UI - Success and Error Message - Power Automate- Power BI - Power Virtual Agents](/wp-content/uploads/2022/05/Chips-5.png)

**Step 3:** Create a component called Success Box with following elements and input property

![Microsoft Power Platform - Chips Power Apps UI - Success and Error Message - Power Automate- Power BI - Power Virtual Agents](/wp-content/uploads/2022/05/Chips-6.png)

Elements include:

- Check icon names **icon\_success** with following dimensions:

![Microsoft Power Platform - Chips Power Apps UI - Success and Error Message - Power Automate- Power BI - Power Virtual Agents](/wp-content/uploads/2022/05/Chips-7.png)

- Text element for message with following dimensions:

![Microsoft Power Platform - Chips Power Apps UI - Success and Error Message - Power Automate- Power BI - Power Virtual Agents](/wp-content/uploads/2022/05/Chips-8.png)
![Microsoft Power Platform - Chips Power Apps UI - Success and Error Message - Power Automate- Power BI - Power Virtual Agents](/wp-content/uploads/2022/05/Chips-9.png)

- A rectangle to wrap icon and label

![Microsoft Power Platform - Chips Power Apps UI - Success and Error Message - Power Automate- Power BI - Power Virtual Agents](/wp-content/uploads/2022/05/Chips-10.png)

- Input property: Add an input property named “successMessage”, this will then be populated with a variable for displaying success message.
- Select the label’s (lbl\_sucessMessage) text property and set it to ‘Success Box’.successMessage

![Microsoft Power Platform - Chips Power Apps UI - Success and Error Message - Power Automate- Power BI - Power Virtual Agents](/wp-content/uploads/2022/05/Chips-11.png)

**Step 4:** After including the above elements, the component should look something like this

![Microsoft Power Platform - Chips Power Apps UI - Success and Error Message - Power Automate- Power BI - Power Virtual Agents](/wp-content/uploads/2022/05/Chips-12.png)

**Step 5**: On the same lines create another component for error box. If you follow the exact steps that were used to create success box with few changes like icon and colour, error box should look this

![Microsoft Power Platform - Chips Power Apps UI - Success and Error Message - Power Automate- Power BI - Power Virtual Agents](/wp-content/uploads/2022/05/Chips-13.png)

**Step 6:** Go back to the Screens tab and add both the components in any screen that has operations being performed. Select Custom, locate your component and add them.

![Microsoft Power Platform - Chips Power Apps UI - Success and Error Message - Power Automate- Power BI - Power Virtual Agents](/wp-content/uploads/2022/05/Chips-14.png)

**Step 7:** Both components are part of the screen now. You will see pending being postfixed at end, it’s because these components will be used in more than one screen, so to distinguish them screen to screen, I postfix them with screen name. I am following Microsoft’s standard for PowerApps coding.

![Microsoft Power Platform - Chips Power Apps UI - Success and Error Message - Power Automate- Power BI - Power Virtual Agents](/wp-content/uploads/2022/05/Chips-15.png)

**Step 8:** In the OnVisible **property, the screen in which these components are added, add the following statements**

![](/wp-content/uploads/2022/05/image-1-edited.png)

**Step 9:** Insert a timer and set their properties to below values

![](/wp-content/uploads/2022/05/image-3.png)

**Step 10:** Go to **component\_successBox\_pending** component and set its **successMessage** (input property) to **successMessage** variable. This will display any message that we set in **successMessage** variable.

**Step 11:** Do the same with **component\_errorBox\_pending**, set its properties with error-based variables.

**Step 12:** One would thereby have a flow that calls an API and then returns success or error Message like this:

![Microsoft Power Platform - Chips Power Apps UI - Success and Error Message - Power Automate- Power BI - Power Virtual Agents](/wp-content/uploads/2022/05/Chips-16.png)

If **statusCode** is 200, I do:

![](/wp-content/uploads/2022/05/image-5.png)

Here what happens: **timer:true**, starts the timer and success box is visible for 5 seconds and then it disappears. Thanks to **OnTimerEnd** property where we make variables false.    
And when API fails, I set

![](/wp-content/uploads/2022/05/image-6.png)

And **error chip** looks like this:

![Microsoft Power Platform - Chips Power Apps UI - Success and Error Message - Power Automate- Power BI - Power Virtual Agents](/wp-content/uploads/2022/05/Chips-17.png)

Hope this helps everyone who is trying to create a **reusable chip component**.
