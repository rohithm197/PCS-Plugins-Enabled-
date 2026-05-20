const JWEValidator = require('twilio-flex-token-validator').functionValidator;
const { Connection } = require('jsforce');

let updateLead = async (leadPhone, context) => {

  var isSandbox = (context.SF_IS_SANDBOX == 'true');
  var salesforceUrl = 'https://login.salesforce.com';

    if(isSandbox === true) {
        salesforceUrl = 'https://test.salesforce.com';
    }

  try {
    const connection = new Connection({
      loginUrl : salesforceUrl
    })
    console.log('context',context);
    console.log('context.SALESFORCE_USERNAME, context.SALESFORCE_PASSWORD',context.SALESFORCE_USERNAME, context.SALESFORCE_PASSWORD);
    await connection.login(context.SALESFORCE_USERNAME, context.SALESFORCE_PASSWORD)
    const records = await connection.sobject('Lead').select("id, name,ownerId,owner.name").where({"Phone":leadPhone}).orderby("CreatedDate", "ASC")
    console.log('records',records);
	const leadtoupdate = await connection.sobject('Lead').find({
            Phone: leadPhone,
            OwnerId:'00G6S000006gCin' 
          }).update({
            Status: 'Opt Out'
          })	
          console.log('leadtoupdate',leadtoupdate);
   
    if(leadtoupdate!=null){
      return {success: true, error: null, leadId: leadtoupdate.Id}
    }else{
      return {success: true, error: null, leadId: ""}
    }
    
  } catch (e) {
    console.log("Error: "+e);
    return {success: false, error: e, leadId: ""}
  }
}

exports.handler = async function(context, event, callback) {

  // set up twilio client
	// const client = context.getTwilioClient();

	// setup a response object
	const response = new Twilio.Response();
	response.appendHeader('Access-Control-Allow-Origin', '*');
	response.appendHeader('Access-Control-Allow-Methods', 'OPTIONS POST');
	response.appendHeader('Content-Type', 'text/html');
	response.appendHeader(
		'Access-Control-Allow-Headers',
		'Content-Type, Authorization, Content-Length, X-Requested-With, User-Agent'
	);
	response.appendHeader('Vary', 'Origin');

  let leadPhoneNumber = event.number;
  const LeadUpdated = await updateLead(leadPhoneNumber, context)
  response.setBody(LeadUpdated.leadId);
  callback((LeadUpdated.success) ? null : LeadUpdated.error, response);
};
