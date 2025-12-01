import {environment} from "../../../../environments/environment";

export const EASEMENT_APPLICATION_FORM = {
  title: "APPLICATION FOR AN EASEMENT - FORM T",
  description: "Complete this form if you have been unable to agree with a neighbour upon an easement over his/her land. To be completed in triplicate.",
  logoPosition: "right",
  widthMode: "responsive",
  width: "1024px",
  pages: [
    {
      name: "clientInformation",
      title: "1. Names and Addresses of Client",
      elements: [
        {
          type: "panel",
          name: "clientInfoPanel",
          title: "Client Information",
          elements: [
            {
              type: "text",
              name: "clientName",
              title: "Name",
              isRequired: true
            },
            {
              type: "text",
              name: "clientAddress",
              title: "Address",
              isRequired: true
            },
            {
              type: "text",
              name: "clientDistrict",
              title: "District",
              isRequired: true
            },
            {
              type: "text",
              name: "clientTelephone",
              title: "Telephone",
              isRequired: true
            },
            {
              type: "text",
              name: "clientMobile",
              title: "Mobile Phone"
            },
            {
              type: "text",
              name: "clientEmail",
              title: "Email",
              inputType: "email",
              isRequired: true
            }
          ]
        }
      ]
    },
    {
      name: "landLocation",
      title: "2. Location of Land",
      elements: [
        {
          type: "panel",
          name: "benefitingLandPanel",
          title: "Land That Will Benefit from Easement",
          elements: [
            {
              type: "text",
              name: "benefitingLandOwnerName",
              title: "Name of landowner which will benefit from the easement",
              isRequired: true
            },
            {
              type: "text",
              name: "benefitingOwnerAddress",
              title: "Address of that owner",
              isRequired: true
            },
            {
              type: "text",
              name: "benefitingLandDistrict",
              title: "District",
              isRequired: true
            },
            {
              type: "radiogroup",
              name: "benefitingPropertyRegime",
              title: "Property regime of land",
              isRequired: true,
              choices: [
                {value: "BONA_FIDE", text: "Bona fide occupants"},
                {value: "CUSTOMARY", text: "Customary"},
                {value: "LEASEHOLD", text: "Leasehold"},
                {value: "FREEHOLD", text: "Freehold"}
              ]
            },
            {
              type: "text",
              name: "benefitingPlotNo",
              title: "Plot No. (if leasehold or freehold)",
              visibleIf: "{benefitingPropertyRegime} = 'LEASEHOLD' or {benefitingPropertyRegime} = 'FREEHOLD'"
            }
          ]
        },
        {
          type: "panel",
          name: "easementLandPanel",
          title: "Land Where Easement is Sought",
          elements: [
            {
              type: "text",
              name: "easementLandLocation",
              title: "Location of land where easement is sought",
              isRequired: true
            },
            {
              type: "text",
              name: "easementLandDistrict",
              title: "District",
              isRequired: true
            },
            {
              type: "text",
              name: "easementLandArea",
              title: "Area of that land (in hectares)",
              inputType: "number",
              isRequired: true
            }
          ]
        }
      ]
    },
    {
      name: "waterSource",
      title: "3. Source of Water",
      elements: [
        {
          type: "panel",
          name: "waterSourcePanel",
          title: "Water Source Information",
          elements: [
            {
              type: "checkbox",
              name: "waterSourceType",
              title: "Select the source of water from or to which you wish to take water",
              isRequired: true,
              choices: [
                {value: "RIVER", text: "River"},
                {value: "LAKE", text: "Lake"},
                {value: "CHANNEL", text: "Channel"},
                {value: "DAM", text: "Dam"},
                {value: "STREAM", text: "Stream"},
                {value: "LAGOON", text: "Lagoon"},
                {value: "DITCH", text: "Ditch"},
                {value: "DRY_RIVERBED", text: "Dry riverbed"},
                {value: "SWAMP", text: "Swamp"},
                {value: "WETLAND", text: "Wetland"},
                {value: "BOREHOLE", text: "Borehole"},
                {value: "DUG_WELL", text: "Dug well"},
                {value: "SPRING", text: "Spring"},
                {value: "OTHER", text: "Other"}
              ],
              maxSelectedChoices: 1
            },
            {
              type: "text",
              name: "waterSourceOther",
              title: "Please specify other source",
              visibleIf: "{waterSourceType} contains 'OTHER'",
              isRequired: true
            },
            {
              type: "text",
              name: "waterSourceName",
              title: "Common name of the source of water",
              isRequired: true
            },
            {
              type: "text",
              name: "waterSourceCoordinates",
              title: "Specific point where the water is or will be taken (UTM coordinates)",
              placeholder: "e.g., 36.12345, -15.67890",
              isRequired: true
            },
            {
              type: "text",
              name: "waterUptakeDistrict",
              title: "District where the water uptake is located (when applicable)"
            },
            {
              type: "comment",
              name: "existingPermitDetails",
              title: "Give details of any water permit you hold to take water from this source",
              placeholder: "Permit number, issue date, and other relevant details"
            },
            {
              type: "file",
              name: "topographicMap",
              title: "Topographic Map (1:50,000)",
              description: "Attach topographic maps indicating location of the intake works, the layout of the works, land which will benefit from the easement, and land over which easement is sought. (Maximum 5 files)",
              storeDataAsText: false,
              allowMultiple: true,
              maxSize: 10485760,
              maxFilesCount: 5,
              acceptedTypes: ".pdf,.jpg,.jpeg,.png"
            }
          ]
        }
      ]
    },
    {
      name: "easementDetails",
      title: "4. Easement",
      elements: [
        {
          type: "panel",
          name: "easementDetailsPanel",
          title: "Easement Details",
          elements: [
            {
              type: "comment",
              name: "easementReason",
              title: "Why do you require the easement?",
              isRequired: true,
              rows: 4
            },
            {
              type: "comment",
              name: "easementForm",
              title: "What form will the easement take?",
              description: "e.g., right-of-way, to construct a pipeline or channel",
              isRequired: true,
              rows: 4
            },
            {
              type: "comment",
              name: "easementWorks",
              title: "What works, if any, do you want to construct on that land?",
              isRequired: true,
              rows: 4
            },
            {
              type: "text",
              name: "easementDuration",
              title: "For how long would you want the easement?",
              description: "e.g., 10 years, permanent, duration of the water permit",
              isRequired: true
            }
          ]
        }
      ]
    },
    {
      name: "affectedPeople",
      title: "5. People Affected",
      elements: [
        {
          type: "panel",
          name: "affectedPeoplePanel",
          title: "Information on Affected Landowners",
          elements: [
            {
              type: "text",
              name: "titleCertificateNumber",
              title: "Number of the certificate of title for the land over which the easement is sought",
              isRequired: true
            },
            {
              type: "comment",
              name: "affectedPeopleNames",
              title: "Names and addresses of all people whom you know can claim an interest in that land",
              placeholder: "List all names and addresses of affected parties",
              isRequired: true,
              rows: 6
            },
            {
              type: "comment",
              name: "peopleRefused",
              title: "Which of these people have refused to grant you an easement?",
              placeholder: "List names of people who have refused",
              rows: 4
            },
            {
              type: "file",
              name: "relevantCorrespondence",
              title: "Relevant Correspondence",
              description: "Please enclose copies of any relevant correspondence regarding the easement request and refusals. (Maximum 5 files)",
              storeDataAsText: false,
              allowMultiple: true,
              maxSize: 10485760,
              maxFilesCount: 5,
              acceptedTypes: ".pdf,.doc,.docx,.jpg,.jpeg,.png"
            }
          ]
        }
      ]
    },
    {
      name: "accompanyngInfo",
      title: "6. Accompanying Information",
      elements: [
        {
          type: "panel",
          name: "documentsPanel",
          title: "Supporting Documents",
          elements: [
            {
              type: "comment",
              name: "documentsList",
              title: "Please list all maps, plans or other documents enclosed with this application",
              placeholder: "List each document with a brief description",
              isRequired: true,
              rows: 6
            },
            {
              type: "file",
              name: "supportingDocuments",
              title: "Upload Supporting Documents",
              description: "Upload all maps, plans, and other supporting documents. (Maximum 5 files)",
              storeDataAsText: false,
              allowMultiple: true,
              maxSize: 10485760,
              maxFilesCount: 5,
              acceptedTypes: ".pdf,.doc,.docx,.jpg,.jpeg,.png,.dwg"
            }
          ]
        }
      ]
    },
    {
      name: "declaration",
      title: "Declaration",
      elements: [
        {
          type: "panel",
          name: "declarationPanel",
          title: "Declaration of the Applicant",
          elements: [
            {
              type: "checkbox",
              name: "declarationAgree",
              title: "Declaration",
              isRequired: true,
              choices: [
                {
                  value: "agree",
                  text: "I certify that the information provided in this form is correct to the best of my knowledge. I also agree that no decision will be made nor action taken with respect to this application until I receive a notification from the Authority of water development that I have provided all the necessary information."
                }
              ]
            },
            {
              type: "signaturepad",
              name: "applicantSignature",
              title: "Signature of Applicant",
              isRequired: true
            },
            {
              type: "text",
              name: "applicantFullNames",
              title: "Full names",
              isRequired: true
            },
            {
              type: "text",
              name: "declarationDate",
              title: "Date",
              inputType: "date",
              isRequired: true,
              defaultValueExpression: "today()"
            }
          ]
        }
      ]
    },
    {
      name: "emergencyApplicationPage",
      title: "Application Priority",
      elements: [
        {
          type: "html",
          name: "emergencyInfo",
          html: "<div style='background: #fff3cd; padding: 15px; border-radius: 5px; border-left: 4px solid #ffc107; margin-bottom: 20px;'>" +
            "<h4 style='margin-top: 0; color: #856404;'>⚠️ Emergency Application</h4>" +
            "<p style='margin-bottom: 0; color: #856404;'>If this is an emergency easement application (e.g., urgent water supply need, critical infrastructure), " +
            "please select 'EMERGENCY' and provide justification documentation. Emergency applications receive expedited processing.</p></div>"
        },
        {
          type: "radiogroup",
          name: "applicationPriority",
          title: "Application Priority",
          isRequired: true,
          choices: [
            {value: "NORMAL", text: "Standard Application"},
            {value: "EMERGENCY", text: "Emergency Application"}
          ],
          defaultValue: "NORMAL"
        },
        {
          type: "comment",
          name: "emergencyReason",
          title: "Emergency Justification",
          description: "Please explain the nature of the emergency and why expedited processing is required",
          isRequired: true,
          visibleIf: "{applicationPriority} = 'EMERGENCY'",
          rows: 5
        },
        {
          type: "file",
          name: "emergencyJustificationDocument",
          title: "Emergency Justification Document",
          description: "Upload supporting documentation for emergency processing (e.g., medical emergency, critical infrastructure failure, etc.). (Maximum 5 files)",
          storeDataAsText: false,
          allowMultiple: true,
          maxSize: 5242880,
          maxFilesCount: 5,
          acceptedTypes: ".pdf,.doc,.docx,.jpg,.jpeg,.png",
          visibleIf: "{applicationPriority} = 'EMERGENCY'",
          isRequired: true
        }
      ]
    }
  ]
};
