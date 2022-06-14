import utility from "./utility";

const responseCode = {
    // General error code
    'GEN0000': {
        code: 'GEN0000',
        msg: ""
    },
    'GEN0001': {
        code: 'GEN0001',
        msg: "Inavlid Api call"
    },
    'GEN0002': {
        code: 'GEN0002',
        msg: "Invalid Or unauthorized User"
    },
    'GEN0003': {
        code: 'GEN0002',
        msg: 'Validation Error.'
    },
    'GEN0004': {
        code: 'GEN0004',
        msg: 'Something went wrong!'
    },
    'GEN0005': {
        code: 'GEN0005',
        msg: 'Unauthorized access'
    },
    'GEN0006': {
        code: 'GEN0006',
        msg: 'Data Updated successfully'
    },
    'GEN0007': {
        code: 'GEN0007',
        msg: 'Action Failed.'
    },
    'GEN0008': {
        code: 'GEN0008',
        msg: 'List of data display Successfully.'
    },
    'GEN0009': {
        code: 'GEN0009',
        msg: 'Record Not Found.'
    },


    // validation error code
    'VAL0001': {
        code: 'VAL0001',
        msg: 'E-mail already in use'
    },
    'VAL0002': {
        code: 'VAL0002',
        msg: 'Current and New Password should not be same.'
    },
    'VAL0003': {
        code: 'VAL0003',
        msg: 'New and Confirm Password should be same.'
    },
    'VAL0004': {
        code: 'VAL0004',
        msg: 'Invalid User.'
    },
    'VAL0005': {
        code: 'VAL0005',
        msg: 'Invalid current password!'
    },
    'VAL0006': {
        code: 'VAL0006',
        msg: 'User Profile is not activated!'
    },
    'VAL0007': {
        code: 'VAL0007',
        msg: 'Invalid Food category!'
    },
    'VAL0008': {
        code: 'VAL0008',
        msg: 'Invalid Source Id!'
    },



    // auth error code
    'AUTH0001': {
        code: 'AUTH0001',
        msg: 'User Created Successfully.'
    },
    'AUTH0002': {
        code: 'AUTH0002',
        msg: 'Failed To Create User.'
    },
    'AUTH0003': {
        code: 'AUTH0003',
        msg: 'Invalid role id.'
    },
    'AUTH0004': {
        code: 'AUTH0004',
        msg: 'Role already assign to this user.'
    },
    'AUTH0005': {
        code: 'AUTH0005',
        msg: 'Invalid Login Id.'
    },
    'AUTH0006': {
        code: 'AUTH0006',
        msg: 'Invalid Password.'
    },
    'AUTH0007': {
        code: 'AUTH0007',
        msg: 'Login Successfully.'
    },
    'AUTH0008': {
        code: 'AUTH0008',
        msg: 'Invalid Email Id.'
    },
    'AUTH0009': {
        code: 'AUTH0009',
        msg: 'Password Updated Successfully.'
    },
    'AUTH0010': {
        code: 'AUTH0010',
        msg: 'Profile Updated Successfully.'
    },
    'AUTH0011': {
        code: 'AUTH0011',
        msg: 'Status Updated Successfully.'
    },
    'AUTH0012': {
        code: 'AUTH0012',
        msg: 'User Deleted Successfully.'
    },
    'AUTH0013': {
        code: 'AUTH0013',
        msg: 'Get User detail Successfully.'
    },
    'AUTH0014': {
        code: 'AUTH0014',
        msg: 'Get User List Successfully.'
    },
    'AUTH0015': {
        code: 'AUTH0015',
        msg: 'OTP verified Successfully.'
    },
    'AUTH0016': {
        code: 'AUTH0016',
        msg: 'OTP sent Successfully.'
    },
    'AUTH0017': {
        code: 'AUTH0017',
        msg: 'Invalid/expired OTP.'
    },
    'AUTH0018': {
        code: 'AUTH0018',
        msg: 'Error occured while generating OTP.'
    },
    'AUTH0019': {
        code: 'AUTH0019',
        msg: 'Email Sent Successfully.'
    },

    // Plant error code
    'PLANT0001': {
        code: 'PLANT0001',
        msg: 'Plant save Successfully.'
    },
    'PLANT0002': {
        code: 'PLANT0002',
        msg: 'Action Failed.'
    },
    'PLANT0003': {
        code: 'PLANT0003',
        msg: 'Plant updated successfully.'
    },
    'PLANT0004': {
        code: 'PLANT0004',
        msg: 'Get Plant Detail successfully.'
    },
    'PLANT0005': {
        code: 'PLANT0005',
        msg: 'Plant list display Successfully.'
    },
    'PLANT0006': {
        code: 'PLANT0006',
        msg: 'Plant Tasks updated successfully.'
    },
    'PLANT0007': {
        code: 'PLANT0007',
        msg: 'Invalid plant Id.'
    },
    'PLANT0008': {
        code: 'PLANT0008',
        msg: 'Invalid stage Id.'
    },
    'PLANT0009': {
        code: 'PLANT0009',
        msg: 'Plant task deleted successfully.'
    },
    'PLANT0010': {
        code: 'PLANT0010',
        msg: 'Plant functionalities save Successfully.'
    },
    'PLANT0011': {
        code: 'PLANT0011',
        msg: 'Invalid Functionality.'
    },
    'PLANT0012': {
        code: 'PLANT0012',
        msg: 'Plant functionalities updated Successfully.'
    },
    'PLANT0013': {
        code: 'PLANT0013',
        msg: 'Plant functionalities list display Successfully.'
    },
    'PLANT0014': {
        code: 'PLANT0014',
        msg: 'Plant functionalities detail display Successfully.'
    },
    'PLANT0015': {
        code: 'PLANT0015',
        msg: 'Plant functionalities Delete Successfully.'
    },
    'PLANT0016': {
        code: 'PLANT0016',
        msg: 'Plant images uploaded Successfully.'
    },
    'PLANT0017': {
        code: 'PLANT0017',
        msg: 'invalid image upload.'
    },
    'PLANT0018': {
        code: 'PLANT0018',
        msg: 'Error occured while uploading file.'
    },
    'PLANT0019': {
        code: 'PLANT0019',
        msg: 'Plant image Deleted Successfully.'
    },
    'PLANT0020': {
        code: 'PLANT0020',
        msg: 'plants images list display Successfully.'
    },
    'PLANT0021': {
        code: 'PLANT0021',
        msg: 'plants images detail display Successfully.'
    },
    'PLANT0022': {
        code: 'PLANT0022',
        msg: 'plants physico detail display Successfully.'
    },
    'PLANT0023': {
        code: 'PLANT0023',
        msg: 'plants nutrional information detail display Successfully.'
    },
    'PLANT0024': {
        code: 'PLANT0024',
        msg: 'plants organoleptic detail display Successfully.'
    },
    'PLANT0025': {
        code: 'PLANT0025',
        msg: 'Plant product categories save Successfully.'
    },
    'PLANT0026': {
        code: 'PLANT0026',
        msg: 'Invalid product category Id.'
    },
    'PLANT0027': {
        code: 'PLANT0027',
        msg: 'plants product categories display Successfully.'
    },
    'PLANT0028': {
        code: 'PLANT0028',
        msg: 'Plant product categories Delete Successfully.'
    },
    'PLANT0029': {
        code: 'PLANT0029',
        msg: 'Plant food categories save Successfully.'
    },
    'PLANT0030': {
        code: 'PLANT0030',
        msg: 'Plant food categories display Successfully.'
    },
    'PLANT0031': {
        code: 'PLANT0031',
        msg: 'Plant food categories Delete Successfully.'
    },
    'PLANT0032': {
        code: 'PLANT0032',
        msg: 'Invalid Plant Parts Id.'
    },
    'PLANT0033': {
        code: 'PLANT0033',
        msg: 'Plant Count display Successfully.'
    },
    'PLANT0034': {
        code: 'PLANT0034',
        msg: 'Plant source list display Successfully.'
    },
    'PLANT0035': {
        code: 'PLANT0035',
        msg: 'Plant status list display Successfully.'
    },
    'PLANT0036': {
        code: 'PLANT0036',
        msg: 'Assinged from list display Successfully.'
    },
    'PLANT0037': {
        code: 'PLANT0037',
        msg: 'Plants toxicology detail display Successfully.'
    },
    'PLANT0038': {
        code: 'PLANT0038',
        msg: 'Plants sustainability detail display Successfully.'
    },
    'PLANT0039': {
        code: 'PLANT0039',
        msg: 'Plants ayurveda detail display Successfully.'
    },
    'PLANT0040': {
        code: 'PLANT0039',
        msg: 'Filters list display Successfully.'
    },
    'PLANT0041': {
        code: 'PLANT0041',
        msg: 'Functionalities list display Successfully.'
    },
    'PLANT0042': {
        code: 'PLANT0042',
        msg: 'Set Default Plant Image Successfully.'
    },
    'PLANT0043': {
        code: 'PLANT0043',
        msg: 'Invalid plant image Id.'
    },
    'PLANT0044': {
        code: 'PLANT0044',
        msg: 'Plant extraction save Successfully.'
    },
    'PLANT0045': {
        code: 'PLANT0045',
        msg: 'Invalid form Id.'
    },
    'PLANT0046': {
        code: 'PLANT0046',
        msg: 'Form list display Successfully.'
    },
    'PLANT0047': {
        code: 'PLANT0047',
        msg: 'Plants Properties Display Successfully.'
    },
    'PLANT0048': {
        code: 'PLANT0048',
        msg: 'Plants Parts list display Successfully.'
    },
    'PLANT0049': {
        code: 'PLANT0048',
        msg: 'Plants extraction list display Successfully.'
    },
    'PLANT0050': {
        code: 'PLANT0050',
        msg: 'Plant extraction updated Successfully.'
    },
    'PLANT0051': {
        code: 'PLANT0051',
        msg: 'Invalid Plant Extraction Id.'
    },
    'PLANT0052': {
        code: 'PLANT0052',
        msg: 'Plant status updated successfully.'
    },
    'PLANT0053': {
        code: 'PLANT0053',
        msg: 'task should be created for this plant.'
    },
    'PLANT0054': {
        code: 'PLANT0054',
        msg: 'task already completed.'
    },



    'ADTIVE0001': {
        code: 'ADTIVE0001',
        msg: 'Additive save Successfully.'
    },
    'ADTIVE0002': {
        code: 'ADTIVE0002',
        msg: 'Additives updated Successfully.'
    },
    'ADTIVE0003': {
        code: 'ADTIVE0003',
        msg: 'Get additives detail Successfully.'
    },
    'ADTIVE0004': {
        code: 'ADTIVE0004',
        msg: 'Get additives list Successfully.'
    },
    'ADTIVE0005': {
        code: 'ADTIVE0005',
        msg: 'Task save Successfully.'
    },
    'ADTIVE0006': {
        code: 'ADTIVE0006',
        msg: 'Invalid status id.'
    },
    'ADTIVE0007': {
        code: 'ADTIVE0007',
        msg: 'Invalid additive id.'
    },
    'ADTIVE0008': {
        code: 'ADTIVE0008',
        msg: 'Additive task detail Successfully.'
    },
    'ADTIVE0009': {
        code: 'ADTIVE0009',
        msg: 'Additive Task Delete Successfully.'
    },
    'ADTIVE0010': {
        code: 'ADTIVE0010',
        msg: 'Additives region save Successfully.'
    },
    'ADTIVE0011': {
        code: 'ADTIVE0011',
        msg: 'Additive resgions list display Successfully.'
    },
    'ADTIVE0012': {
        code: 'ADTIVE0012',
        msg: 'Additive resgions detail display Successfully.'
    },
    'ADTIVE0013': {
        code: 'ADTIVE0013',
        msg: 'Additives functionalities save Successfully.'
    },
    'ADTIVE0014': {
        code: 'ADTIVE0014',
        msg: 'Additives functionalities updated Successfully.'
    },
    'ADTIVE0015': {
        code: 'ADTIVE0015',
        msg: 'Additives functionalities list display Successfully.'
    },
    'ADTIVE0016': {
        code: 'ADTIVE0016',
        msg: 'Additives functionalities details display Successfully.'
    },
    'ADTIVE0017': {
        code: 'ADTIVE0017',
        msg: 'Additives functionalities deleted Successfully.'
    },
    'ADTIVE0018': {
        code: 'ADTIVE0018',
        msg: 'Additives physico detail display Successfully.'
    },
    'ADTIVE0019': {
        code: 'ADTIVE0019',
        msg: 'Additive organoleptic detail display Successfully.'
    },
    'ADTIVE0020': {
        code: 'ADTIVE0020',
        msg: 'Additive product categories save Successfully.'
    },
    'ADTIVE0021': {
        code: 'ADTIVE0021',
        msg: 'Additives product categories display Successfully.'
    },
    'ADTIVE0022': {
        code: 'ADTIVE0022',
        msg: 'Additive product categories Delete Successfully.'
    },
    'ADTIVE0023': {
        code: 'ADTIVE0023',
        msg: 'Additive food categories save Successfully.'
    },
    'ADTIVE0024': {
        code: 'ADTIVE0024',
        msg: 'Additive food categories display Successfully.'
    },
    'ADTIVE0025': {
        code: 'ADTIVE0025',
        msg: 'Additive food categories Delete Successfully.'
    },
    'ADTIVE0026': {
        code: 'ADTIVE0026',
        msg: 'Get additives count Successfully.'
    },
    'ADTIVE0027': {
        code: 'ADTIVE0027',
        msg: 'Additives status list display Successfully.'
    },
    'ADTIVE0028': {
        code: 'ADTIVE0028',
        msg: 'Additive replacement save Successfully.'
    },
    'ADTIVE0029': {
        code: 'ADTIVE0029',
        msg: 'Additive replacements Delete Successfully.'
    },
    'ADTIVE0030': {
        code: 'ADTIVE0030',
        msg: 'Additive replacement regions save Successfully.'
    },
    'ADTIVE0031': {
        code: 'ADTIVE0031',
        msg: 'Invalid combination id.'
    },
    'ADTIVE0032': {
        code: 'ADTIVE0032',
        msg: 'Additives replacement regions detail display Successfully.'
    },
    'ADTIVE0033': {
        code: 'ADTIVE0033',
        msg: 'Additive replacements regions Delete Successfully.'
    },
    'ADTIVE0034': {
        code: 'ADTIVE0034',
        msg: 'Filters list display Successfully.'
    },


    'REGION0001': {
        code: 'REGION0001',
        msg: 'Invalid Region Id.'
    },
    'REGION0002': {
        code: 'REGION0002',
        msg: 'Plants Region save successfully.'
    },
    'REGION0003': {
        code: 'REGION0003',
        msg: 'Plant resgions list display Successfully.'
    },
    'REGION0004': {
        code: 'REGION0004',
        msg: 'Plant resgions details display Successfully.'
    },

    //   
    'PRODUCT0001': {
        code: 'PRODUCT0001',
        msg: 'User product saved successfully.'
    },
    'PRODUCT0002': {
        code: 'PRODUCT0002',
        msg: 'Could not save product details.'
    },
    'PRODUCT0003': {
        code: 'PRODUCT0003',
        msg: 'You already have product with this name, please choose different one.'
    },
    'PRODUCT0007': {
        code: 'PRODUCT0007',
        msg: 'Invalid product Id.'
    },
    'PRODUCT0008': {
        code: 'PRODUCT0008',
        msg: 'Product images uploaded Successfully.'
    },
    'PRODUCT0009': {
        code: 'PRODUCT0009',
        msg: 'Action failed.'
    },
    'PRODUCT0010': {
        code: 'PRODUCT0010',
        msg: 'Error occured while uploading file.'
    },
    'PRODUCT0011': {
        code: 'PRODUCT0011',
        msg: 'Product categories list display Successfully.'
    },
    'PRODUCT0012': {
        code: 'PRODUCT0012',
        msg: 'Product list display Successfully.'
    },
    'PRODUCT0013': {
        code: 'PRODUCT0013',
        msg: 'Product image deleted Successfully.'
    },
    'PRODUCT0014': {
        code: 'PRODUCT0014',
        msg: 'Error occured while deleting product image.'
    },
    'PRODUCT0015': {
        code: 'PRODUCT0015',
        msg: 'Product deleted Successfully.'
    },
    'PRODUCT0016': {
        code: 'PRODUCT0016',
        msg: 'Upload atleast 1 file'
    },
    'PRODUCT0017': {
        code: 'PRODUCT0017',
        msg: 'Max files limit reached'
    },
    'PRODUCT0018': {
        code: 'PRODUCT0018',
        msg: 'Product updated Successfully.'
    },
    'PRODUCT0019': {
        code: 'PRODUCT0019',
        msg: ' Product image Deleted Successfully.'
    },
    'PRODUCT0020': {
        code: 'PRODUCT0020',
        msg: 'Product details fetched Successfully.'
    },
    'PRODUCT0021': {
        code: 'PRODUCT0021',
        msg: 'Product Ingredients list display Successfully.'
    },
    'PRODUCT0022': {
        code: 'PRODUCT0022',
        msg: 'Product Ingredient updated Successfully.'
    },
    'PRODUCT0023': {
        code: 'PRODUCT0023',
        msg: 'Product Ingredient deleted Successfully.'
    },
    'PRODUCT0024': {
        code: 'PRODUCT0024',
        msg: 'Product default image updated Successfully.'
    },
    'PRODUCT0025': {
        code: 'PRODUCT0025',
        msg: 'Product status updated Successfully.'
    },
    'PRODUCT0026': {
        code: 'PRODUCT0026',
        msg: 'Invalid product category Id.'
    },
    'PRODUCT0027': {
        code: 'PRODUCT0027',
        msg: 'Product shared Successfully.'
    },
    'PRODUCT0028': {
        code: 'PRODUCT0028',
        msg: 'Shared Products list display Successfully.'
    },
    'PRODUCT0029': {
        code: 'PRODUCT0029',
        msg: 'Product already shared with emails list display Successfully.'
    },
    'PRODUCT0030': {
        code: 'PRODUCT0030',
        msg: 'Email revoked Successfully.'
    },
    'PRODUCT0031': {
        code: 'PRODUCT0031',
        msg: 'Popular Products list display Successfully.'
    },
    'PRODUCT0032': {
        code: 'PRODUCT0032',
        msg: 'Product replacements searched Successfully.'
    }
}

// add below code for maintain response message formating

for (let index in responseCode) {
    responseCode[index].msg = utility.titleCase(responseCode[index].msg);
}

export default responseCode;