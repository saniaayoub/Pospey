import * as yup from 'yup';

export const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9-]+(\.[a-zA-Z]{2,})?$/;
const phoneRegex = /^\+?[0-9]{7,15}$/;

export const LoginSchema = yup.object().shape({
  userName: yup
    .string()
    .required('Email or Phone is required')
    .test('email-or-phone', 'Enter a valid email or phone number', value => {
      if (!value) return false;
      return emailRegex.test(value) || phoneRegex.test(value);
    }),
  password: yup.string().required('Password is required'),
  deviceToken: yup.string(),
  version: yup.string().required('version is required'),
});

export const SignUpSchema = yup.object().shape({
  userName: yup
    .string()
    .matches(emailRegex, 'Invalid email')
    .required('Email is required'),
  // countryCode: yup.string().required(),
  // cellNumber: yup.string().required(),
  password: yup.string().required('Password is required'),
  // .matches(
  //   /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[a-zA-Z\d!@#$%^&*]{8,}$/,
  //   'Too weak password',
  // ),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('password'), ''], 'Passwords must match')
    .required('Confirm Password is required'),
  tnC: yup.boolean().oneOf([true], 'Please accept the terms and conditions'),
});

export const ResetPassSchema = yup.object().shape({
  password: yup.string().required('Password is required'),
  // .matches(
  //   /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[a-zA-Z\d!@#$%^&*]{8,}$/,
  //   'Too weak password',
  // ),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('password'), ''], 'Passwords must match')
    .required('Confirm Password is required'),
});

export const changePassSchema = yup.object().shape({
  oldPassword: yup.string().required('Password is required'),
  // .matches(
  //   /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[a-zA-Z\d!@#$%^&*]{8,}$/,
  //   'Too weak password',
  // ),
  newPassword: yup.string().required('Confirm Password is required'),
});

export const ForgetPasswordSchema = yup.object().shape({
  email: yup.string().email('Invalid email').required('Email is required'),
});

export const ProductSchema = yup.object().shape({
  productName: yup.string().required('Product Name is required'),
  quantityTypeId: yup.string().required('Quantity id is required'),
  productBarcode: yup.string(),
  image: yup.string(),
  receiptQuantity: yup.string(),
  purchaseRate: yup.string(),
  retailRate: yup.string(),
  quickCode: yup.string(),
  sku: yup.string(),
  taxRate: yup.string(),
  productDescription: yup.string(),
  categoryName: yup.string(),
});

export const ProductEditSchema = yup.object().shape({
  productName: yup.string().required('Product Name is required'),
  productBarcode: yup.string(),
  quickCode: yup.string(),
  sku: yup.string(),
});

export const CustomerSchema = yup.object().shape({
  name: yup.string().required('Name is required'),
  mobileNo: yup.string().required('Mobile Number is required'),
  notes: yup.string(),
  address: yup.string(),
  gender: yup.string(),
  image: yup.string(),
});

export const ProfileSchema = yup.object().shape({
  userImage: yup.string(),
  userFullName: yup.string(),
  shopTypeId: yup.string(),
  shopType: yup.string(),
  shopTypeOtherName: yup.string(),
  shopName: yup.string(),
  shopAddress: yup.string(),
  email: yup.string(),
});

export const StaffSchema = yup.object().shape({
  userFullName: yup.string(),
  cellNumber: yup.string(),
  // email: yup.string().email('Invalid email'),
  userRoleId: yup.string(),
});

export const HelpSchema = yup.object().shape({
  email: yup.string().email('Invalid email').required('Email is required'),
  subject: yup.string().required('Subject is required'),
  message: yup.string().required('Message is required'),
});
