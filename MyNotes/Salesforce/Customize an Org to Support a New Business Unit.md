# Manage User Access

## Introduction

In this project, you’ll get hands-on practice setting up some of the basic but oh-so-useful functions a business needs when implementing Salesforce—from adding users and creating Chatter groups to modifying your data model to fit your business needs and automating processes for max efficiency.

You’ll find step-by-step instructions on how to get some important functions going for team members in your Customer Support department. By going through these exercises, you’ll learn what's possible with the Salesforce platform and some of its specific applications. So let’s dive in.

## Launch a New Trailhead Playground

Before you begin, we strongly recommend creating a new Trailhead Playground. To do this, scroll to the bottom of this page, click the three dots next to **Launch**, and select **Create a Trailhead Playground**. It typically takes 3–4 minutes for Salesforce to create your Trailhead Playground.

Note: Yes, we really mean a brand-new Trailhead playground! If you use an existing org or playground, you can run into problems completing this project.

## Create New Users

It just takes a few clicks, and you’re ready to enter a new user’s information into your Salesforce org. Some fields are mandatory (such as name and email), and others can be skipped if they’re not applicable to a particular user.

Kenya Collins, the manager over your Customer Support department, asked you to add her new team members to your org. Let’s start by creating a user record for Fumiko Suzuki, a member of the Customer Support team headquartered in Japan. Use these details:

1. Click the **setup gear** ![Gear icon](https://res.cloudinary.com/hy4kyit2a/f_auto,fl_lossy,q_70/learn/projects/customize-an-org-to-support-a-new-business-unit/manage-user-access/images/85611ddd90d69912997b57ea6502928f_kix.zbt3kbiubjiq.png) and select **Setup**.  
    
2. Enter `Users` in the Quick Find Box, then select **Users**. ![Arrow pointing to the Quick Find textbox in Setup](https://res.cloudinary.com/hy4kyit2a/f_auto,fl_lossy,q_70/learn/projects/customize-an-org-to-support-a-new-business-unit/manage-user-access/images/f4a45424489f659cc06ea85df91dedeb_kix.npe0zip6l0c5.png)  
    
3. Click **New User**. Complete the new user record with these details:

| Field        | Value                                                                                           |
| ------------ |:----------------------------------------------------------------------------------------------- |
| First Name   | Fumiko                                                                                          |
| Last Name    | Suzuki                                                                                          |
| Alias        | fsuzu                                                                                           |
| Email        | (enter an email address)                                                                        |
| Username     | (auto-populates with your email address-replace using the formula in the yellow note box above) |
| Nickname     | fsuzuki                                                                                         |
| Title        | Customer Support Rep                                                                            |
| Department   | Customer Support                                                                                |
| Role         | Customer Support, International                                                                 |
| User License | Salesforce Platform                                                                             |
|              | Standard Platform User                                                                          |

1. Next, fill in her Locale settings, including time zone and language.  

- Time Zone = **(GMT +09:00) Japan Standard Time (Asia/Tokyo)**  
- Locale = **Japanese (Japan)**  
- Language = **Japanese**  

5. Click **Save**

## Verify Your Email Address

In a future step, you will be sending a test email from within Salesforce. Salesforce requires that users have a verified email address to send emails through Salesforce, such as sends to contacts or leads. So while you are setting up users, it is a perfect time to verify your user email address is well... verified.

1. From setup, click **Users**.  
2. Click on _[your name]_ to open the Advanced User Details.  
3. Click **[Verify]** next to your email address. Note: If it already says [Verified] next your email address then you are good and do not need to do anything additional.  
4. Click **OK** in the pop-up window.  
5. Check your email and click the verification link.

# Manage Chatter

## Introduction

Chatter, Salesforce’s enterprise collaboration platform, is a great place for your customer support team to communicate about things such as support cases and tasks. In this corporate social network, they can follow both people and documents, and be a part of public, private, and unlisted Chatter groups to collaborate with their teams and work together on projects.

## Follow Account Records
Users need to follow certain records so they can see updates in their Chatter feed, including field changes, posts, tasks, and comments. Show Aaron how to follow an account, then create a case under the record he’s following.
These are the instructions Aaron needs in order to follow the Edge Communications account:

1. Click the **App Launcher** and select **Service**.  
2. Click the **Accounts** tab.  
3. Click **Accounts** **list view** and change the view to **All Accounts**.  
4. Click **Edge Communications**.  
5. Click **Follow**.
Now create a case on the Edge Communications account:

1. Scroll down to the Cases related list and click **New**.
2. Fill out the Case information with these details:

| Field       | Value                         |
| ----------- | ----------------------------- |
| Case Origin | Email                         |
| Type        | Electronic                    |
| Case Reason | Performance                   |
| Subject     | Laptop not working            |
| Description | Client new laptop not working |

3. Click **Save**.

## Create a Chatter Group
Next, Aaron would like to have a private Chatter Group for customer support reps for the Edge Communications account to make communication between far-flung team members easier. Here’s how to set up that group for him:

1. Click the **App Launcher**.
2. Enter `Groups` in the Search apps and items... box and select **Groups**.  
3. Click **New**.  
    Note: If you get an error when trying to create a new group, switch to Salesforce Classic to create the group and then switch back to Lightning.  
4. Fill in the new group information with these details:

| Field           | Value                                                                         |
| --------------- |:----------------------------------------------------------------------------- |
| Group Name      | Edge Communications Customer Support                                          |
| Description     | Collaboration space for Customer Support teams related to Edge Communications |
| Access Type     | Private                                                                       |
| Allow Customers | Select                                                                        |

Tip: You need to scroll down here to see the additional Group settings.

5. Click **Save & Next**. Skip the Upload Picture section and click **Next**.  
6. On the **Manage Members** screen, click **Add** next to Fumiko Suzuki and Aaron Hartzler.  
    Note: You may need to search for these users to add them to the Chatter group. ![Manager Users dialog.](https://res.cloudinary.com/hy4kyit2a/f_auto,fl_lossy,q_70/learn/projects/customize-an-org-to-support-a-new-business-unit/manage-chatter/images/4a1f7ddffa4dee6a729ca45fb1214a37_kix.7uq723gg3s9m.png)  
7. Click **Done**.  
8. Where it says **Share an update**, post this message to the group: `Welcome to the Edge Communications Customer Support group. We will use this space to share efficiency and workflow improvement ideas for Edge Communications customer support cases.`
9. Click **Share**.  
    Note: You can like or comment on this post.  
    
To get member participation rolling in his new group, Aaron asked you to show him how to post a poll. Here are the instructions:

1. Navigate to Groups, and click **Edge Communications Customer Support**.  
2. Click **Poll** to choose the Poll action, and fill out the question and answer fields:

| Field    | Value                                                                            |
| -------- |:-------------------------------------------------------------------------------- |
| Question | Are we doing a good job handling Edge Communications customer support inquiries? |
| Choice 1 | Yes                                                                              |
| Choice 2 | No                                                                               |

3. Click **Ask**.


# Modify Your Data Model
## Introduction

Salesforce offers lots of customization options that allow you to tailor your org to fit the needs of your teams. Like a gearhead tricking out a muscle car, you can add some pretty sleek bells and whistles—creating processes and record types, customizing fields, and creating picklists—all to suit the needs of your business and keep its engine purring.

## Customize Fields

Your users need custom fields to capture their unique business data. You can add custom fields for each of the tabs and objects that your organization uses, with field limits dependent on your org edition (see [Custom Fields Allowed Per Object help article](https://help.salesforce.com/s/articleView?id=sf.custom_field_allocations.htm&type=5) to learn more).

Manager Kenya Collins would like you to create a custom Support Plan Start Date field for her team. Here’s how to get that done for her:

1. Click the **setup gear** and select **Setup**.  
2. Click the **Object Manager** tab.  
3. Click **Account**, then click **Fields & Relationships**.  
4. At the top of the Fields & Relationships section, click **New**.  
5. Select the **Date** radio button, and click **Next**.
6. Complete the new field details in Step 2:

| Field       | Value                                    |
|:----------- |:---------------------------------------- |
| Field Label | Support Plan Start Date                  |
| Description | Start date of current support plan       |
| Help Text   | When did the current support plan begin? |
7. Click **Next**, then complete Step 3.  
- In the Read-Only column header, select the checkbox.  
- In the Read-Only column, deselect the **Custom: Support Profile** and **System Administrator** checkboxes.  
8. Click **Next**, then click **Save**.

Kenya also requested you show a few members of her support team how to update support plan information on an account. Use the Edge Communications account as an example:

1. Click the **App Launcher** and select **Service**.  
2. Click the **Accounts** tab, and select **Edge Communications** from the list.  
3. Click **Details**.  
4. Scroll down. Next to the Support Plan Start Date, hover over the help icon to view the help text. ![Closeup of the Edge Commuications record detail, showing the help icon text for the Support Plan Start Date field](https://res.cloudinary.com/hy4kyit2a/f_auto,fl_lossy,q_70/learn/projects/customize-an-org-to-support-a-new-business-unit/modify-your-data-model/images/76c700fd322f91d0eed8973eefa78f12_kix.rxqu6p03is8.png)  
5. Click the **pencil icon** at the end of that field, to enable inline editing of the field.  
6. Select the date of one year ago today.  
7. Click **Save**.  

## Create Dependent Picklists

Dependent picklists help users enter accurate and consistent data. A dependent picklist is a custom or multi-select picklist for which the valid values depend on the value of another field, called the controlling field. Controlling fields can be any picklist (with at least one and fewer than 300 values) or checkbox field on the same record.

Create a dependency between the Stage field and the Delivery/Installation Status field:

1. Click the **setup gear** and select **Setup**.  
2. Click the **Object Manager** tab.  
3. Click **Opportunity**.  
4. Click **Fields & Relationships**.  
5. Click **Field Dependencies**.  
6. Click **New**, and set up the new field dependency with these details:

| Field             | Value                        |
|:----------------- |:---------------------------- |
| Controlling Field | Stage                        |
| Dependent Field   | Delivery/Installation Status |

7. Click **Continue**.  
8. At the top of the table, click **Next** until you see the Closed Won and Closed Lost columns.  
9. Double-click **In progress, Yet to begin**, and **Completed** in the Closed Won column to highlight them. ![Screenshot of the page used to include or exclude selected values from a dependent picklist](https://res.cloudinary.com/hy4kyit2a/f_auto,fl_lossy,q_70/learn/projects/customize-an-org-to-support-a-new-business-unit/modify-your-data-model/images/cbfcada16df0f75298cf956a666e337c_kix.gu92fp6p754d.png)  
10. Click **Preview**, and then test the dependency by selecting different stages and viewing the different close reasons available for the Closed Won stage.  
11. Click **Close** to close the preview window.  
12. Click **Save**, and click **OK** to accept the warning that not all dependent values have been included.  

## Create a Support Process

After another meeting with Kenya, it’s come to light that your support team needs two different processes for keeping track of the status of customer product support and billing inquires in your Salesforce org.

Create a new support process for them:

1. From Setup, click the **Home** tab.  
2. Enter `Support Processes` in the Quick Find box and select **Support Processes**.  
3. At the top of the Support Process section, click **New** and fill in these details:

| Field                    | Value                                |
|:------------------------ |:------------------------------------ |
| Existing Support Process | Master                               |
| Support Process Name     | Product Support                      |
| Description              | Process for logging customer support |

4. Click **Save**.  
5. Ensure that **New** is selected in the Default drop-down.  
6. Click **Save**.  
7. At the top of the Support Process section, click **New** and fill in these details:

| Field                    | Value                                 |
|:------------------------ |:------------------------------------- |
| Existing Support Process | Master                                |
| Support Process Name     | Billing                               |
| Description              | Process for logging billing inquiries |

8. Click **Save**.  
9. Ensure that **New** is selected in the Default drop-down.  
10. Click **Save**.  

## Add Picklist Values

Picklist values specific to a situation reduce your users’ frustration and improve accuracy over a generic bucket where a catch-all would be otherwise selected. A customer calling with a product issue has different needs than one with a billing issue, and the agent entering the case will need to select different values to handle them.

Add new Case Type picklist values for agents to choose from.

1. From Setup, click the **Object Manager** tab
2. Click **Case** then **Fields & Relationships**.  
3. Click **Type**.  
4. Click **New** under Case Type Picklist Values and enter each of the following picklist values (each value needs to be on a separate line): 

- `Refund`
- `Credit Card`
- `Subscription`
- `Problem`
- `Feature Request`
- `Question`

5. Click **Save**.

## Create Record Types

Record types determine the business processes, picklist values, and page layouts that are available to you when creating records. Create Billing and Product Support record types so they can be utilized by your support team.

Here’s how to create the two new records types:

1. From Setup, click the **Object Manager** tab.  
2. Click **Case** then **Record Types**.  
3. Click **New**.  
4. Complete the record type details in Step 1:

| Field                | Value                               |
|:-------------------- |:----------------------------------- |
| Existing Record Type | Master                              |
| Record Type Label    | Product Support                     |
| Record Type Name     | [auto-generated]                    |
| Support Process      | Product Support                     |
| Description          | Use to log customer support issues. |
| Active               | Select                              |

5. In the Make Available column header, deselect the checkbox.  
6. In the Make Available column, select the **Custom: Support Profile** and **System Administrator** checkboxes.  
7. Click **Next**.  
8. In Step 2, ensure that the **Apply one layout to all profiles** radio button is selected.  
9. From the Select Page Layout list, select **Case (Support) Layout**. ![Screenshot of the Step 2 dialog, which allows you to assign page layouts](https://res.cloudinary.com/hy4kyit2a/f_auto,fl_lossy,q_70/learn/projects/customize-an-org-to-support-a-new-business-unit/modify-your-data-model/images/90240421aa3fc4ef144671936b72af08_kix.w4h6d8wyzr5s.png)  
    
10. Click **Save**.  
11. In the Picklists Available for Editing section click **Edit** next to Type. Move **Mechanical**, **Structural**, **Refund**, **Credit Card**, and **Subscription** from Selected Values to Available Values. No Default selected.  
12. Click **Save**.  
13. Select Record Types again and click **New**.  
14. Complete the record type details in Step 1:

| Field                | Value                                  |
|:-------------------- |:-------------------------------------- |
| Existing Record Type | Master                                 |
| Record Type Label    | Billing                                |
| Record Type Name     | [auto-generated]                       |
| Support Process      | Billing                                |
| Description          | Use to report customer billing issues. |
| Active               | Select                                 |

15. In the Make Available column, select the **Custom: Support Profile** and **System Administrator** checkboxes.  
16. Click **Next**.  
17. In Step 2, ensure that the **Apply one layout to all profiles** checkbox is selected.  
18. From the Select Page Layout list, select **Case (Support) Layout**.  
19. Click **Save**.  
20. In the Picklists Available for Editing section click **Edit** next to Type. Select and remove **Mechanical**, **Electrical**, **Structural**, and **Feature Request**.  
21. Click **Save**.  

Since you’ve created new support processes and record types for Kenya’s team, they’re now able to create cases for Billing and Product Support that help them more efficiently take care of customer needs. Kenya would like you to show the team leads how to do this task.

Here are the instructions to create a new Product Support case:

1. Click the **App Launcher** and select **Service**.  
2. Click the **Accounts** tab, and select **Edge Communications** from the list.
3. Scroll down to the Cases related list and click **New**.
4. From the Record Type of new record picklist select **Product Support**, then click **Next**.
5. Fill in these product support case details:

| Field       | Value                                                    |
|:----------- |:-------------------------------------------------------- |
| Product     | (choose any product from drop-down)                      |
| Type        | Electrical                                               |
| Case Origin | Phone                                                    |
| Case Reason | Performance                                              |
| Subject     | Laptop Power                                             |
| Description | Laptop does not turn on when the power button is pressed |

6. Click **Save**.

The instructions for creating a new Billing case are very similar:

1. Click the **Accounts** tab and choose **Edge Communications** from the list  
2. Scroll down to the Cases related list and click **New**.  
3. From the Record Type of new record picklist select **Billing**, then click **Next**.  
4. Fill in these billing support case details:

| Field       | Value                                               |
|:----------- |:--------------------------------------------------- |
| Product     | (choose any product from the drop-down)             |
| Type        | Electronic                                          |
| Case Origin | Email                                               |
| Case Reason | Other                                               |
| Subject     | CC overpayment not refunded                         |
| Description | Overpayment for a purchase not refunded to customer |

5. Click **Save**.


## Create a Letterhead
Your Customer Support team isn’t generic, and their correspondence shouldn’t be either. Manager Kenya Collins has requested you create custom letterhead for her team’s HTML email templates.

Before creating and customizing letterhead for the Customer Support team, you’ll need to save the Support Team logo to your org.

1. Open this [image](https://developer.salesforce.com/files/GetCloudyConsultingLogo.png) and save to your desktop.  
2. Click the **App Launcher**.  
3. Enter `Files` in the Search apps and items... box and select **Files**.  
4. Click **Upload Files**.  
5. Choose the image you just saved to your desktop.  
6. Ensure the title is **GetCloudyConsultingLogo**.  
    Note: To edit the title name, click the **down arrow** to the right of the file. Click **Edit File Details** and rename to **GetCloudyConsultingLogo**.  

Now create a letterhead:

1. Click the **App Launcher**.  
2. Enter `Letterheads` in the Search apps and items... box and select **Enhanced Letterheads**.  
3. Click **New**.  
4. Complete the details about the new letterhead:

| Field       | Value                                                                                                      |
| ----------- | ---------------------------------------------------------------------------------------------------------- |
| Name        | General Customer Support                                                                                   |
| Description | Use this letterhead for all public facing communications if no specific Customer Support letterhead exists |

5. Click in the header section and click the **insert image icon**.  
    Note: If you receive the "insufficient privileges" error in the Letterhead Content, navigate to Setup>Lightning Email Templates and toggle on Folders and Enhanced Sharing. Refresh your browser.  
6. Select **Browse or Upload**.  
7. Select the **GetCloudyConsultingLogo** from the Owned by Me menu and click **Insert**.  
8. Click in the Header section and move the cursor to the next line by pressing ENTER.  

Add merge fields:

1. Enter the word `Dear`.  
2. Press the SPACEBAR.  
3. Click the **Insert merge field icon**.  ![Insert merge field icon highlighted.](https://res.cloudinary.com/hy4kyit2a/f_auto,fl_lossy,q_70/learn/projects/customize-an-org-to-support-a-new-business-unit/configure-an-email-letterhead-and-template/images/1d716e7cf23c84b0fa61ed70a9601440_kix.flo5la2ofhc4.png)  
4. In the Select Merge Field, enter `First Name` and select **First Name**.  
5. Click **Insert**.  
6. Add a **comma** after the last curly bracket and then press ENTER.  ![Enhanced letterhead with first name merge field](https://res.cloudinary.com/hy4kyit2a/f_auto,fl_lossy,q_70/learn/projects/customize-an-org-to-support-a-new-business-unit/configure-an-email-letterhead-and-template/images/32b6903c4a1384bd4eccacdbf95dbd8d_kix.l156pgil473u.png) 
7. Click **Save**.  

## Letterhead + Email Template

Now create an email template with the General Customer Support letterhead:

1. Click the **App Launcher**.  
2. Enter `Email Templates` in the Search apps and items... box and select **Email Templates**.  
3. Click **New Email Template**.  
4. Fill in these details:

| Field               | Value                                                                                   |
| ------------------- | --------------------------------------------------------------------------------------- |
| Email Template Name | Public Facing General                                                                   |
| Description         | To be used for all public facing emails if there is no more specific template available |
| Folder              | Public Email Templates                                                                  |
| Subject             | <<REPLACE WITH SUBJECT>>                                                                |
| Enhanced Letterhead | General Customer Support                                                                |

5. Click **Save**.

## Send an Email Test

Finally, test your email template.

1. Click the **App Launcher**.  
2. Enter `Contacts` in the Search apps and items... box and select **Contacts**.  
3. Change the Contacts list view to **All Contacts** and select **Andy Young**.  
4. Under the Details tab, edit the Email for this contact to your email address.  
5. Click **Save**.  
6. On the right, in the Activity tab, click the **send an email** icon. (You may have to click **More** to find it.)  
7. Click the **Insert, create, or update template icon**.  
8. Select the **Public Facing General** template from list that appears.  
9. Click **Insert** on the pop-up.  
10. Review the template for accuracy.  
11. In the Subject field, delete **<<REPLACE WITH SUBJECT>>** and fill in a subject line of your choice.  
12. Click in the dashed line box and enter text of your choice, this will be displayed in the body of the email.  
13. Click **Send**.
14. Check your inbox for the email.  
    

Now that you’ve improved the look of communications for Customer Support, move on to the last step in this project, where you’ll help the team work more efficiently by automating a few processes.

## Resources

- [Salesforce Help: Set Up Organization-Wide Email Addresses](https://help.salesforce.com/s/articleView?id=sf.emailadmin_manage_orgwide_email_addresses.htm&type=5)