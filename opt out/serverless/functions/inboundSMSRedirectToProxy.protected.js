const { Connection } = require('jsforce');

exports.handler = async function (context, event, callback) {
  const client = context.getTwilioClient();

  const {
    ACCOUNT_SID,
    PROXY_SERVICE_SID,
    FLEX_CHAT_SERVICE_SID, // Conversation Service SID
  } = context;

  const { OptOutType, To, From } = event;

  const redirectUrl = `https://webhooks.twilio.com/v1/Accounts/${ACCOUNT_SID}/Proxy/${PROXY_SERVICE_SID}/Webhooks/Message`;

  console.log('ACCOUNT_SID', ACCOUNT_SID);
  console.log('PROXY_SERVICE_SID', PROXY_SERVICE_SID);
  console.log('FLEX_CHAT_SERVICE_SID', FLEX_CHAT_SERVICE_SID);

  console.log('OptOutType:', OptOutType);
  console.log('To:', To);
  console.log('From:', From);

  console.log('redirectUrl', redirectUrl);

  try {
    if (OptOutType) {
      console.log('Opt out detected - type =', OptOutType);

      const leadPhone = From;
      const optOutFlag = OptOutType === 'STOP';

      /**
       * ============================================================
       * SALESFORCE UPDATE
       * ============================================================
       */
      if (optOutFlag) {
        const isSandbox = context.SF_IS_SANDBOX === 'true';

        let salesforceUrl = 'https://login.salesforce.com';

        if (isSandbox) {
          salesforceUrl = 'https://test.salesforce.com';
        }

        try {
          const connection = new Connection({
            loginUrl: salesforceUrl,
          });

          console.log(
            'Logging into Salesforce:',
            context.SALESFORCE_USERNAME
          );

          await connection.login(
            context.SALESFORCE_USERNAME,
            context.SALESFORCE_PASSWORD
          );

          /**
           * Find Lead
           */
          const leadRecords = await connection
            .sobject('Lead')
            .find({
              Phone: leadPhone,
            })
            .select('Id');

          console.log('Lead Records:', leadRecords);

          if (leadRecords && leadRecords.length > 0) {
            const leadId = leadRecords[0].Id;

            /**
             * Update Lead Status
             */
            await connection.sobject('Lead').update({
              Id: leadId,
              Status: 'Opt Out',
            });

            console.log('Lead updated successfully:', leadId);

            /**
             * Create Conversation Record
             */
            await connection
              .sobject('Lead_Conversation__c')
              .create({
                Consumer_Lead__c: leadId,
                Conversation__c:
                  '<b>' +
                  leadPhone +
                  '</b>: <span>STOP</span>',
              });

            console.log(
              'Lead_Conversation__c record created'
            );
          }
        } catch (sfError) {
          console.error(
            'Salesforce Error:',
            sfError
          );
        }
      }

      /**
       * ============================================================
       * TWILIO CONVERSATIONS MIGRATION
       * ============================================================
       *
       * OLD:
       * client.chat.v2.services(...).channels(...)
       *
       * NEW:
       * client.conversations.v1.conversations(...)
       * ============================================================
       */

      const conversationUniqueName = `${From}-${To}`;

      console.log(
        'Updating Conversation:',
        conversationUniqueName
      );

      try {
        /**
         * Fetch Conversation using uniqueName
         */
        const conversations =
          await client.conversations.v1
            .conversations
            .list({
              limit: 50,
            });

        const conversation = conversations.find(
          (conv) =>
            conv.uniqueName === conversationUniqueName
        );

        if (!conversation) {
          console.log(
            'Conversation not found:',
            conversationUniqueName
          );
        } else {
          console.log(
            'Conversation SID:',
            conversation.sid
          );

          /**
           * Parse attributes safely
           */
          let conversationAttributes = {};

          try {
            conversationAttributes = JSON.parse(
              conversation.attributes || '{}'
            );
          } catch (attrErr) {
            console.log(
              'Unable to parse conversation attributes'
            );
          }

          /**
           * Merge attributes
           */
          const updatedConversationAttributes = {
            ...conversationAttributes,
            customerOptOutFlag: optOutFlag,
          };

          /**
           * Update Conversation Attributes
           */
          await client.conversations.v1
            .conversations(conversation.sid)
            .update({
              attributes: JSON.stringify(
                updatedConversationAttributes
              ),
            });

          console.log(
            'Conversation updated successfully:',
            conversationUniqueName
          );
        }
      } catch (conversationError) {
        console.error(
          'Conversation Update Error:',
          conversationError
        );
      }
    }
  } catch (error) {
    console.error('Main Error:', error);
  } finally {
    /**
     * Redirect back to Proxy webhook
     */
    const response = new Twilio.Response();

    response.setStatusCode(302);

    response.setHeaders({
      Location: redirectUrl,
    });

    console.log('Returning redirect response');

    callback(null, response);
  }
};