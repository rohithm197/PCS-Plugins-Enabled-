exports.handler = async function (context, event, callback) {
  console.log('Incoming Event:', event);

  const client = context.getTwilioClient();
  const response = new Twilio.Response();

  const { ConversationSid, From, To } = event;

  try {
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

    /**
     * Fetch Conversation
     */
    const conversation = await client.conversations.v1
      .conversations(ConversationSid)
      .fetch();

    console.log(
      'Fetched Conversation:',
      conversation.sid
    );

    /**
     * If uniqueName is not set,
     * set it as customerNumber-twilioNumber
     */
    if (!conversation.uniqueName) {
      const conversationUniqueName = `${From}-${To}`;

      console.log(
        'Setting conversation uniqueName:',
        conversationUniqueName
      );

      /**
       * Update Conversation uniqueName
       */
      await client.conversations.v1
        .conversations(ConversationSid)
        .update({
          uniqueName: conversationUniqueName,
        });

      console.log(
        'Conversation uniqueName updated successfully'
      );
    } else {
      console.log(
        'Conversation uniqueName already exists:',
        conversation.uniqueName
      );
    }

    return callback(null, response);
  } catch (error) {
    console.error(
      'Conversation Migration Error:',
      error
    );

    return callback(error);
  }
};