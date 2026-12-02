import { patch } from '@mui/material';
//import { title } from 'process';
import { Label } from 'src/components/label';
import { SvgColor } from 'src/components/svg-color';

// ----------------------------------------------------------------------

const icon = (name: string) => <SvgColor src={`/assets/icons/navbar/${name}.svg`} />;

export type NavItem = {
  title: string;
  path?: string;
  icon?: React.ReactNode;
  info?: React.ReactNode;
  children?: NavItem[];
};

export const navData = [
  {
    title: 'Dashboard',
    path: '/',
    icon: icon('ic-analytics'),
  },
  {
    title: 'HRIS',
    path: '/hris',
    icon: icon('ic-analytics'),

    children: [
        {
          title: 'Company',
          path: '/company',
          icon: icon('ic-user'),
        },
        {
          title: 'Department',
          path: '/department',
          icon: icon('ic-user'),
        },
        {
          title: 'Designation',
          path: '/designation',
          icon: icon('ic-user'),
        },
        {
          title: 'Division',
          path: '/division',
          icon: icon('ic-user'),
        },
        {
          title: 'Section',
          path: '/section',
          icon: icon('ic-user'),
        },
        {
          title: 'Buisness-unit',
          path: '/buisness-unit',
          icon: icon('ic-user'),
        },
        {
          title: 'Nature-Of-Employment',
          path: '/nature-of-employment',
          icon: icon('ic-user'),
        },                                                             
        {
          title: 'Employee',
          path: '/employee',
          icon: icon('ic-user'),
        },
        {
          title: 'User',
          path: '/users',
          icon: icon('ic-user'),
        },
        {
          title: 'Attendance Role',
          path: '/attendance-role',
          icon: icon('ic-cart'),
        },         
        {
          title: 'Attendance',
          path: '/attendance',
          icon: icon('ic-cart'),
        },             
     ],
   },  
  {
    title: 'Access control',
    path: '/access-control',
    icon: icon('ic-analytics'),

  children: [
    {
      title: 'Module',
      path: '/module',
      icon: icon('ic-analytics'),
    },
    {
      title: 'Menu',
      path: '/menu',
      icon: icon('ic-analytics'),
    },
    {
      title: 'Menu Permission',
      path: '/menu-permission',
      icon: icon('ic-analytics'),
    },
    {
      title: 'Company module',
      path: '/company-module',
      icon: icon('ic-analytics'),
    },        
    {
      title: 'Roles',
      path: '/roles',
      icon: icon('ic-analytics'),
    },
    {
      title: 'Assign Roles',
      path: '/roles/assign-role',
      icon: icon('ic-analytics'),
    },
    {
      title: 'Assigned Roles List',
      path: '/roles/assign-role-list',
      icon: icon('ic-analytics'),
    },
    {
      title: 'Permissions',
      path: '/permissions',
      icon: icon('ic-analytics'),
    },
    {
      title: 'Assign Permissions',
      path: '/permissions/assign-permission',
      icon: icon('ic-analytics'),
    },
    ],
  },   
  {
    title: 'Approval',
    path: '/approvals/pending',
    icon: icon('ic-analytics'),

  children: [
    {
      title: 'Pending approvals',
      path: '/approvals/pending',
      icon: icon('ic-analytics'),
    },
    {
      title: 'Approval-workflows',
      path: '/approval-workflows',
      icon: icon('ic-analytics'),
    },    
    ],
  }, 
 

  // ------------------------------------------------
  // HIERARCHY DROPDOWN
  // ------------------------------------------------

  {
    title: 'Market Hierarchy',
    path: '/hierarchy',
    icon: icon('ic-analytics'),

    children: [        
      {
        title: 'Hierarchy Level',
        path: '/hierarchy/level',
        icon: icon('ic-analytics'),
      },
      {
        title: 'Hierarchy Node',
        path: '/hierarchy/node',
        icon: icon('ic-analytics'),
      },
      {
        title: 'Assign Node',
        path: '/assign-node',
        icon: icon('ic-analytics'),
      },        
     ],
   },   
  {
    title: 'Tour plan',
    path: '/tour-plan',
    icon: icon('ic-analytics'),
  }, 
  {
    title: 'Market',
    path: '/geofench',
    icon: icon('ic-cart'),
  },
  {
    title: 'Order',
    path: '/order',
    icon: icon('ic-cart'),
  },  
  {
    title: 'Product',
    path: '/product',
    icon: icon('ic-analytics'),

  children: [
    {
      title: 'Category',
      path: '/category',
      icon: icon('ic-analytics'),
    },
    {
      title: 'Sub-category',
      path: '/sub-category',
      icon: icon('ic-analytics'),
    },    
    {
      title: 'Brand',
      path: '/brand',
      icon: icon('ic-analytics'),
    },
    {
      title: 'Unit',
      path: '/unit',
      icon: icon('ic-analytics'),
    },
    {
      title: 'Product',
      path: '/product',
      icon: icon('ic-analytics'),
    },
    {
      title: 'Product Stock',
      path: '/product-stock',
      icon: icon('ic-analytics'),
    },
    {
      title: 'Product Pricing',
      path: '/product-price',
      icon: icon('ic-analytics'),
    },

    {
      title: 'Catalog',
      path: '/catalog',
      icon: icon('ic-analytics'),
    },
      
    ],
  }, 
  {
    title: 'Report',
    path: '/report',
    icon: icon('ic-analytics'),
  children: [
    {
      title: 'Employee Report',
      path: '/report/daily-attendance-report',
      icon: icon('ic-analytics'),
    },
    {
      title: 'Attendance Summary',
      path: '/report/employee-attendance-summary',
      icon: icon('ic-analytics'),
    },    
    {
      title: 'Market Visit Report',
      path: '/report/employee-visit-report',
      icon: icon('ic-analytics'),
    },
    {
      title: 'Order Summary',
      path: '/report/daily-order-summary',
      icon: icon('ic-analytics'),
    },
    {
      title: 'Monthly Performance Report',
      path: '/report/monthly-performance-report',
      icon: icon('ic-analytics'),
    },
    {
      title: 'Market Map',
      path: '/report/geofence-map',
      icon: icon('ic-analytics'),
    },
    {
      title: 'Live Location',
      path: '/employee-live-location',
      icon: icon('ic-analytics'),
    },    
    {
      title: 'Employee Location History',
      path: '/employee-location',
      icon: icon('ic-analytics'),
    },
     
    ],
  },
  
  {
    title: 'Geography',
    path: '/geography -hierarchy',
    icon: icon('ic-analytics'),

    children: [        
      {
        title: 'Geography Level',
        path: '/country-hiearchy-lavel',
        icon: icon('ic-analytics'),
      },
      {
        title: 'Geography Node',
        path: '/country-hiearchy-node',
        icon: icon('ic-analytics'),
      },
      {
        title: 'Assign To Geography Node',
        path: '/assign-to-market-node',
        icon: icon('ic-analytics'),
      },        
     ],
  },
  // {
  //   title: 'Product',
  //   path: '/products',
  //   icon: icon('ic-cart'),
  //   info: (
  //     <Label color="error" variant="inverted">
  //       +3
  //     </Label>
  //   ),
  // },
  // {
  //   title: 'Blog',
  //   path: '/blog',
  //   icon: icon('ic-blog'),
  // },
  // {
  //   title: 'Sign in',
  //   path: '/sign-in',
  //   icon: icon('ic-lock'),
  // },
  // {
  //   title: 'Not found',
  //   path: '/404',
  //   icon: icon('ic-disabled'),
  // },
];
