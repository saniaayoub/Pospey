/**
 * @typedef {Object} data
 * @property {string} storeName - The name of the store.
 * @property {string} [storeLogo] - Optional URL to the store's logo.
 * @property {string} [storeAddress] - Optional store address for footer.
 * @property {string} [storeContact] - Optional contact number.
 * @property {string} printDate - The date the invoice was printed.
 */

import moment from 'moment-timezone';
import {formatNumber} from '../../helper/functions';
import {OrderStatusEnum} from '../../helper/enums';

const PaymentSalesTemp = data => {
  const allPaymentReceipts = data?.reportData?.allPaymentReceipts;
  const cashSummary = data?.reportData?.cashPaymentReceipts;
  const cardSummary = data?.reportData?.cardPaymentReceipts;
  const onlineSummary = data?.reportData?.onlinePaymentReceipts;
  const foodpandaSummary = data?.reportData?.foodPandaPaymentReceipts;

  const paymentMethods = [
    {id: 'cash', label: 'Cash', summary: cashSummary},
    {id: 'card', label: 'Card', summary: cardSummary},
    {id: 'online', label: 'Online', summary: onlineSummary},
    {id: 'foodpanda', label: 'FoodPanda', summary: foodpandaSummary},
  ];
  const shouldShowMethod = id => {
    // Check if payment method exists in data?.paymentMethods
    const methodExists = data?.paymentMethods?.some(
      method => method?.name?.toLowerCase() === id.toLowerCase(),
    );

    return !!methodExists;
  };

  const {shopStartTime, shopEndTime, timezone} = data?.shopTimings;

  const to12HourFormat = time => {
    const [hours, minutes] = time.split(':');
    const h = parseInt(hours);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const formattedHour = h % 12 || 12;
    return `${formattedHour}:${minutes} ${ampm}`;
  };

  return `
    <html>
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Payment Sales Report</title>
        <link href="https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
        <style>
          :root {
            --heading-color: #292b33;
            --secondary-color: #6b6f80;
            --separator-color: #dcdee6;
            --secondary-text: #121619;
            --table-header: #f2f4f8;
            --row-separator: #dde1e6;
            --web-font-size: 12px;
          }

          * {
            box-sizing: border-box;
            padding: 0;
            margin: 0;
          }

          body {
            font-family: "Noto Sans", sans-serif;
            font-size: 12pt;
            min-height: 100vh;
          }

          ul {
            list-style: none;
          }

          p,
          h1,
          h2 {
            margin: 0;
            padding: 0;
          }

          .wrapper {
          flex:1;
            width: 100%;
            padding: 30px 40px;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            min-height: 100vh;
            height: 100%;
            margin-bottom:20px;
            padding-bottom:20px;
          }

          .wrapper > div {
            display: flex;
            flex-direction: column;
            flex: 1;
            height: 100%;
          }

          .logo {
            display: flex;
            align-items: center;
          }

          .logo img {
            width: 50px;
            height: 50px;
            margin-right: 10px;
          }

        
          .storeName {
            font-size: 18px;
            font-weight: bold;
          }
            h1 {
            font-size: 20px;
            font-weight: 700;
          font-family: "Noto Sans";
          }
      .after-section {
    page-break-before: always;  /* Force new page before this content */
    }
          header {
            display: flex;
            justify-content: space-between;
            align-items: center;
          }

          th {
            color: var(--secondary-text);
            font-family: "Noto Sans";
            font-weight: 500;
            font-size: var(--web-font-size);
            line-height: 1.2rem;
            padding: 0.5rem;
            border-top: 1px solid var(--row-separator);
          }

          td {
            color: var(--secondary-text);
            font-size: var(--web-font-size);
            line-height: 1.5rem;
            font-family: "Noto Sans";
            font-weight: 400;
           padding: 0.6rem;
          }

          table {
            border-collapse: collapse;
            width: 100%;
            page-break-inside: auto; /* allows table to break naturally */
            margin-bottom: 50px; 
          }

        
          .headlabel {
            font-size: 12px;
            letter-spacing: 0.25px;
            line-height: 18px;
            font-family: "Noto Sans";
            font-weight: 600;
            color: var(--heading-color);
          }
          .label {
            font-size: 10px;
            letter-spacing: 0.25px;
            line-height: 18px;
            font-family: "Noto Sans";
            font-weight: 600;
            color: var(--heading-color);
          }

          .headingValue {
            font-size: 16px;
            letter-spacing: 0.25px;
            line-height: 24px;
            font-family: "Noto Sans";
            font-weight: 700;
            color: var(--heading-color);
            margin-top: 20px;
          }

          .informationCard {
            padding: 1rem 0;
          }

          .informationCard > li {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            padding-top: 0.5rem;
          }


.tablevalue {
            font-family: "Noto Sans";
            font-weight: 500;
            letter-spacing: 0.25px;
            font-size: 10px;
            line-height: 28px;
            color: var(--secondary-color);
          }
          .value {
            font-family: "Noto Sans";
            font-weight: 500;
            letter-spacing: 0.25px;
            font-size: 12px;
            line-height: 28px;
            color: var(--secondary-color);
          }

          .tableSection {
            padding: 10px 0;
          }

          .amountLabel {
            font-family: "Noto Sans";
            font-size: 14px;
            font-weight: 600;
            color: var(--heading-color);
          }

          .textStyle {
            font-family: "Noto Sans";
            font-size: 12px;
            color: var(--heading-color);
          }

            footer {
              position: relative;  /* keep as relative for normal flow */
              margin-top: 20px;    /* space after table */
              padding-top: 10px;
              display: flex;
              justify-content: space-between;
              align-items: center;
  }


          /* Web Styles */
  .wrapper {
            padding: 2rem;
            display: flex;
            flex-direction: column;
            height: calc(100% - 0px);
            /* border: 1px solid; */
          }

    
          .footer-left {
            max-width: 70%;
          }

          .footer-right {
            max-width: 30%;
            align-items: flex-start;
            justify-content: flex-start;
          }

          .border-bottom-cell {
            border-bottom: 1px solid var(--row-separator);
          }
  

          @media print {
            @page {
              size: A4;
              margin: 5mm;
            }

            body {
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }

            body .headingValue {
              font-size: 16pt !important;
              line-height: 16px !important;
            }

            body .headlabel {
              font-size: 12pt !important;
              line-height: 16px !important;
            }
            body .label {
              font-size: 10pt !important;
              line-height: 16px !important;
            }

            body .value {
              font-size: 12pt !important;
              line-height: 12px !important;
            }


            body .tablevalue {
              font-size: 10pt !important;
              line-height: 12px !important;
            }

            body .wrapper {
              padding: 20px !important;
             
            }
                /* Table handling */
  table {
    page-break-inside: auto;   /* allow table to break naturally */
    margin-bottom: 50px;       /* gap at bottom before footer */
  }

  tr {
    page-break-inside: avoid;  /* avoid splitting rows */
    page-break-after: auto;
  }

  /* Footer always at bottom of page */
  footer {
    position: fixed;           /* fixed at bottom of every page */
    bottom: 0;
    left: 0;
    right: 0;
    height: 50px;              /* adjust based on your footer height */
    margin: 0;
    padding: 10px 20px;        /* keep your padding */
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: white;         /* ensures footer content is visible */
  }

  body {
    margin-bottom: 70px;       /* leave space for footer */
  }
          }

          @media print and (size: A5) {
            @page {
              size: A5;
            }

            body .label {
              font-size: 10pt !important;
              line-height: 14px !important;
            }

            body .value {
              font-size: 8pt !important;
              line-height: 8px !important;
            }
          }

          @media print and (max-width: 210mm) {
            th,
            td {
              font-size: 10px;
                padding: 6px;
            }

            .headingValue,
            .label {
              font-size: 14px;
              line-height: 16px;
            }

            .value {
              font-size: 8px;
              line-height: 12px;
            }

            .wrapper {
              padding: 20px;
            }
          }
        </style> 
      </head>
      <body>
        <main class="wrapper">
          <div>
            <header>
              <div class="logo">
                ${
                  data?.storeLogo
                    ? `<img src="${data?.storeLogo}" alt="Logo">`
                    : ''
                }
                ${
                  data?.storeName
                    ? `<div class="storeName">${data?.storeName}</div>`
                    : ''
                }
              </div>
            </header>

            <p class="headingValue" style="font-size:16px;margin-bottom:20px;">
             Payment Sales Report
            </p>

            <div>
              <div>
                <ul class="informationCard">
                ${
                  shopStartTime && shopEndTime
                    ? ` <li>
                    <h2 class="headlabel" style="margin-bottom:5px; padding:0;">Timings:</h2>
                    <p class="value" style="margin-bottom:5px; padding:0;">${to12HourFormat(
                      shopStartTime,
                    )} - ${to12HourFormat(shopEndTime)} (${timezone})</p>
                  </li>`
                    : ``
                }
                
            <li>
              <h2 class="headlabel" style="margin-bottom:5px; padding:0;">Period:</h2>
              <p class="value" style="margin-bottom:5px; padding:0;">  ${
                data?.period
              }</p>
            </li>
                  <li>
                    <h2 class="headlabel" style="margin-bottom:5px; padding:0;">Print Date:</h2>
                    <p class="value" style="margin-bottom:5px; padding:0;">${
                      data?.printDate
                    }</p>
                  </li>

                 
                </ul>
              </div>

             
<div>
            <p class="headingValue" style="font-size:16px;margin-bottom:20px;">
            Payment Summary
            </p>


             ${(() => {
               const methods = paymentMethods.filter(
                 m => shouldShowMethod(m?.id) && 'summary' in m,
               );
               if (!methods?.length) return '';
               return `<div style="display:flex; flex-wrap:wrap; gap:20px; margin-bottom:20px;">${methods
                 .map(
                   m => `<div style="flex: 0 0 calc(50% - 10px); max-width: calc(50% - 10px);">
                            <h1 style="padding:0;">${m.label}:</h1>
                            <ul class="informationCard">
                              <li>
                                <h2 class="headlabel" style="margin-bottom:5px; padding:0;">Total Orders:</h2>
                                <p class="value" style="margin-bottom:5px; padding:0;">${formatNumber(
                                  m.summary?.totalOrder,
                                )}</p>
                              </li>
                                <li>
                                <h2 class="headlabel" style="margin-bottom:5px; padding:0;">Total Gross Sales:</h2>
                                <p class="value" style="margin-bottom:5px; padding:0;">${formatNumber(
                                  m.summary?.totalGrossAmount,
                                )}</p>
                              </li>
                          
                              <li>
                                <h2 class="headlabel" style="margin-bottom:5px; padding:0;">Total Discount:</h2>
                                <p class="value" style="margin-bottom:5px; padding:0;">${
                                  data?.currency
                                } ${formatNumber(
                     m.summary?.totalDiscountAmount,
                   )}</p>
                   ${
                     data?.taxEnabled
                       ? `</li>

                     
<li><h2 class="headlabel" style="margin-bottom:5px; padding:0;">Total Tax:</h2>
                                <p class="value" style="margin-bottom:5px; padding:0;">${formatNumber(
                                  m.summary?.totalTaxAmount,
                                )}</p>
                              </li>`
                       : ``
                   }
                             
                              <li>
                                <h2 class="headlabel" style="margin-bottom:5px; padding:0;">Total Net Sales:</h2>
                                <p class="value" style="margin-bottom:5px; padding:0;">${
                                  data?.currency
                                } ${formatNumber(m.summary?.totalNetAmount)}</p>
                              </li>

                                 <li>
                                <h2 class="headlabel" style="margin-bottom:5px; padding:0;">Total Refund:</h2>
                                <p class="value" style="margin-bottom:5px; padding:0;">${formatNumber(
                                  m.summary?.totalRefundAmount,
                                )}</p>
                              </li>
                            </ul>
                          </div>`,
                 )
                 .join('')}</div>`;
             })()}




              </div>
              
<div>
  <p class="headingValue" style="font-size:16px;margin-bottom:20px;">
           Total Payment Summary
            </p>

             <div>

                <ul class="informationCard">
                <li>
              <h2 class="headlabel" style="margin-bottom:5px; padding:0;">Total Orders:  </h2>
              <p class="value" style="margin-bottom:5px; padding:0;">${formatNumber(
                allPaymentReceipts?.totalOrder,
              )}</p>
                </li>
                 <li>
                    <h2 class="headlabel" style="margin-bottom:5px; padding:0;">Total Gross Sales:  </h2>
                    <p class="value" style="margin-bottom:5px; padding:0;">${
                      data?.currency
                    } ${formatNumber(allPaymentReceipts?.totalGrossAmount)}</p>
                  </li>
              
                  <li>
                    <h2 class="headlabel" style="margin-bottom:5px; padding:0;">Total Discount:  </h2>
                    <p class="value" style="margin-bottom:5px; padding:0;">${
                      data?.currency
                    } ${formatNumber(
    allPaymentReceipts?.totalDiscountAmount,
  )}</p>
                  </li>
                      
                ${
                  data?.taxEnabled
                    ? ` <li>
                    <h2 class="headlabel" style="margin-bottom:5px; padding:0;">Total Tax:  </h2>
                    <p class="value" style="margin-bottom:5px; padding:0;">${
                      data?.currency
                    } ${formatNumber(allPaymentReceipts?.totalTaxAmount)}</p>
                  </li>`
                    : ``
                }
                    
                     <li>
                    <h2 class="headlabel" style="margin-bottom:5px; padding:0;">Total Net Sales:   </h2>
                    <p class="value" style="margin-bottom:5px; padding:0;">${
                      data?.currency
                    } ${formatNumber(allPaymentReceipts?.totalNetAmount)}</p>
                  </li>

                   <li>
                    <h2 class="headlabel" style="margin-bottom:5px; padding:0;">Total Refund:  </h2>
                    <p class="value" style="margin-bottom:5px; padding:0;">${
                      data?.currency
                    } ${formatNumber(allPaymentReceipts?.totalRefundAmount)}</p>
                  </li>
                </ul>
              </div>
</div>


${(() => {
  const methods = paymentMethods.filter(
    m => shouldShowMethod(m?.id) && 'summary' in m,
  );

  if (!methods?.length) return '';

  return methods
    .map(m => {
      const sales = m.summary?.customerSales;

      return `
        <section class="tableSection after-Section">
          <p class="headingValue" style="font-size:16px;margin-bottom:20px;">
            ${m.label} Payment Report
          </p>

          <table class="table">
            <thead>
              <tr>
                <th class="label" style="width:20%; text-align: left;">Date & Time</th>
                <th class="label" style="width:18%; text-align: center;">Invoice No.</th>
                <th class="label" style="width:20%; text-align: center;">Customer Name</th>
                <th class="label" style="width:14%; text-align: center;">Table</th>
                <th class="label" style="width:15%; text-align: center;">Amount</th>
              </tr>
            </thead>

            ${
              !sales || sales.length === 0
                ? `
                  <tbody style="border-top: 1px solid var(--separator-color);">
                    <tr>
                      <td colspan="6"
                        class="value"
                        style="padding: 5rem 0; text-align: center;">
                        No Data Found
                      </td>
                    </tr>
                  </tbody>
                `
                : `
                  <tbody style="border-top: 1px solid var(--separator-color);">
                    ${sales
                      .map(
                        item => `
                          <tr>
  <td class="tablevalue"
      style="width:20%; padding:0.7rem 0; margin:1rem 0; text-align:left;${
        item.orderStatusId === OrderStatusEnum.Cancelled
          ? ' color:red !important;'
          : ''
      }">
    ${moment(item?.orderDateTime).format('DD MMM, YY hh:mmA')}
  </td>
  <td class="tablevalue"
      style="width:18%; padding:0.7rem 0; margin:1rem 0; text-align:center;${
        item.orderStatusId === OrderStatusEnum.Cancelled
          ? ' color:red !important;'
          : ''
      }">
    ${item?.orderNo ?? ''}
  </td>

  <td class="tablevalue"
      style="width:20%; padding:0.7rem 0; margin:1rem 0; text-align:center;${
        item.orderStatusId === OrderStatusEnum.Cancelled
          ? ' color:red !important;'
          : ''
      }">
    ${item?.customerName ?? ''}
  </td>

  <td class="tablevalue"
      style="width:14%; padding:0.7rem 0; margin:1rem 0; text-align:center;${
        item.orderStatusId === OrderStatusEnum.Cancelled
          ? ' color:red !important;'
          : ''
      }">
    ${item?.tableName ?? ''}
  </td>
${
  item.orderStatusId === OrderStatusEnum.Cancelled && item?.refundAmount > 0
    ? `<td class="tablevalue"
      style="width:15%; padding:0.7rem 0; margin:1rem 0; text-align:center; color:red !important;">
    (${formatNumber(item?.netAmount ?? 0)})
  </td>`
    : `<td class="tablevalue"
      style="width:15%; padding:0.7rem 0; margin:1rem 0; text-align:center;${
        item.orderStatusId === OrderStatusEnum.Cancelled
          ? ' color:red !important;'
          : ''
      }">
    ${formatNumber(item?.netAmount ?? 0)}
  </td>`
}
 
</tr>

                        `,
                      )
                      .join('')}
                  </tbody>
                `
            }
          </table>
        </section>
      `;
    })
    .join('');
})()}
                
            </div>

            <footer>
              <div class="footer-left">
                ${
                  data?.storeAddress
                    ? `<p class="textStyle">${data?.storeAddress}</p>`
                    : ''
                }
                ${
                  data?.storeContact
                    ? `<p class="amountLabel">Contact #: ${data?.storeContact}</p>`
                    : ''
                }
              </div>
              <div class="footer-right">
              ${
                data?.taxEnabled
                  ? ``
                  : `<svg width="80" height="40" viewBox="0 0 64 32" fill="none" xmlns="http://www.w3.org/2000/svg"> 
                    <path d="M2.35979 5.64957C3.10645 5.64957 3.65045 5.80157 3.99179 6.10557C4.33312 6.40424 4.50379 6.82291 4.50379 7.36157C4.50379 7.60157 4.46379 7.83091 4.38379 8.04957C4.30912 8.26824 4.18379 8.46557 4.00779 8.64157C3.83179 8.81224 3.59712 8.94824 3.30379 9.04957C3.01579 9.14557 2.66112 9.19357 2.23979 9.19357H1.62379V11.3616H0.759786V5.64957H2.35979ZM2.29579 6.37757H1.62379V8.46557H2.14379C2.46912 8.46557 2.74112 8.43091 2.95979 8.36157C3.17845 8.28691 3.34112 8.17224 3.44779 8.01757C3.55979 7.85757 3.61579 7.64957 3.61579 7.39357C3.61579 7.05224 3.50912 6.79891 3.29579 6.63357C3.08779 6.46291 2.75445 6.37757 2.29579 6.37757ZM9.11699 9.20157C9.11699 9.55891 9.06899 9.87624 8.97299 10.1536C8.87699 10.4309 8.74099 10.6656 8.56499 10.8576C8.38899 11.0496 8.17565 11.1962 7.92499 11.2976C7.67432 11.3936 7.39165 11.4416 7.07699 11.4416C6.78899 11.4416 6.52232 11.3936 6.27699 11.2976C6.03165 11.1962 5.81832 11.0496 5.63699 10.8576C5.46099 10.6656 5.32232 10.4309 5.22099 10.1536C5.11965 9.87624 5.06899 9.55624 5.06899 9.19357C5.06899 8.71891 5.14899 8.31624 5.30899 7.98557C5.47432 7.65491 5.70899 7.40424 6.01299 7.23357C6.32232 7.05757 6.68499 6.96957 7.10099 6.96957C7.49565 6.96957 7.84232 7.05757 8.14099 7.23357C8.44499 7.40424 8.68232 7.65491 8.85299 7.98557C9.02899 8.31624 9.11699 8.72157 9.11699 9.20157ZM5.94099 9.20157C5.94099 9.52157 5.98099 9.79891 6.06099 10.0336C6.14099 10.2629 6.26632 10.4389 6.43699 10.5616C6.60765 10.6842 6.82632 10.7456 7.09299 10.7456C7.35965 10.7456 7.57832 10.6842 7.74899 10.5616C7.91965 10.4389 8.04499 10.2629 8.12499 10.0336C8.20499 9.79891 8.24499 9.52157 8.24499 9.20157C8.24499 8.87091 8.20232 8.59357 8.11699 8.36957C8.03699 8.14557 7.91165 7.97491 7.74099 7.85757C7.57565 7.73491 7.35699 7.67357 7.08499 7.67357C6.68499 7.67357 6.39432 7.80691 6.21299 8.07357C6.03165 8.34024 5.94099 8.71624 5.94099 9.20157ZM12.7025 9.20157C12.6758 9.09491 12.6438 8.97757 12.6065 8.84957C12.5745 8.72157 12.5425 8.59357 12.5105 8.46557C12.4785 8.33224 12.4492 8.20957 12.4225 8.09757C12.3958 7.98557 12.3745 7.89757 12.3585 7.83357H12.3265C12.3158 7.89757 12.2972 7.98557 12.2705 8.09757C12.2492 8.20957 12.2225 8.33224 12.1905 8.46557C12.1585 8.59357 12.1265 8.72424 12.0945 8.85757C12.0625 8.98557 12.0278 9.10291 11.9905 9.20957L11.3505 11.3536H10.4065L9.2145 7.04157H10.0785L10.6385 9.22557C10.6812 9.37491 10.7185 9.53224 10.7505 9.69757C10.7878 9.86291 10.8198 10.0229 10.8465 10.1776C10.8785 10.3269 10.8998 10.4522 10.9105 10.5536H10.9425C10.9532 10.4842 10.9692 10.3989 10.9905 10.2976C11.0118 10.1909 11.0332 10.0816 11.0545 9.96957C11.0812 9.85224 11.1052 9.74024 11.1265 9.63357C11.1532 9.52691 11.1798 9.43891 11.2065 9.36957L11.8945 7.04157H12.8225L13.4945 9.36957C13.5265 9.47624 13.5612 9.60424 13.5985 9.75357C13.6358 9.89757 13.6678 10.0416 13.6945 10.1856C13.7265 10.3242 13.7478 10.4442 13.7585 10.5456H13.7905C13.8012 10.4549 13.8198 10.3376 13.8465 10.1936C13.8732 10.0442 13.9052 9.88424 13.9425 9.71357C13.9852 9.54291 14.0252 9.38024 14.0625 9.22557L14.6385 7.04157H15.4945L14.2865 11.3536H13.3185L12.7025 9.20157ZM17.6944 6.96957C18.0731 6.96957 18.3984 7.04957 18.6704 7.20957C18.9424 7.36424 19.1504 7.58824 19.2944 7.88157C19.4437 8.17491 19.5184 8.52157 19.5184 8.92157V9.38557H16.6224C16.6331 9.82824 16.7477 10.1669 16.9664 10.4016C17.1904 10.6362 17.5024 10.7536 17.9024 10.7536C18.1797 10.7536 18.4251 10.7296 18.6384 10.6816C18.8571 10.6282 19.0811 10.5509 19.3104 10.4496V11.1536C19.0971 11.2496 18.8784 11.3216 18.6544 11.3696C18.4357 11.4176 18.1744 11.4416 17.8704 11.4416C17.4544 11.4416 17.0864 11.3589 16.7664 11.1936C16.4464 11.0282 16.1957 10.7829 16.0144 10.4576C15.8384 10.1269 15.7504 9.72157 15.7504 9.24157C15.7504 8.75624 15.8304 8.34557 15.9904 8.00957C16.1557 7.67357 16.3824 7.41757 16.6704 7.24157C16.9637 7.06024 17.3051 6.96957 17.6944 6.96957ZM17.6944 7.62557C17.3904 7.62557 17.1451 7.72424 16.9584 7.92157C16.7771 8.11891 16.6704 8.39891 16.6384 8.76157H18.6704C18.6704 8.53757 18.6357 8.34024 18.5664 8.16957C18.4971 7.99891 18.3904 7.86557 18.2464 7.76957C18.1024 7.67357 17.9184 7.62557 17.6944 7.62557ZM22.4593 6.96957C22.5339 6.96957 22.6166 6.97491 22.7073 6.98557C22.7979 6.99091 22.8726 6.99891 22.9313 7.00957L22.8433 7.80157C22.7846 7.78557 22.7153 7.77224 22.6353 7.76157C22.5553 7.75091 22.4806 7.74557 22.4113 7.74557C22.2513 7.74557 22.0966 7.77757 21.9473 7.84157C21.8033 7.90024 21.6726 7.98824 21.5553 8.10557C21.4379 8.21757 21.3446 8.35624 21.2753 8.52157C21.2113 8.68691 21.1793 8.87624 21.1793 9.08957V11.3616H20.3313V7.04957H21.0033L21.1153 7.81757H21.1473C21.2379 7.66291 21.3473 7.52157 21.4753 7.39357C21.6033 7.26557 21.7499 7.16424 21.9153 7.08957C22.0806 7.00957 22.2619 6.96957 22.4593 6.96957ZM25.0242 6.96957C25.4029 6.96957 25.7282 7.04957 26.0002 7.20957C26.2722 7.36424 26.4802 7.58824 26.6242 7.88157C26.7736 8.17491 26.8482 8.52157 26.8482 8.92157V9.38557H23.9522C23.9629 9.82824 24.0776 10.1669 24.2962 10.4016C24.5202 10.6362 24.8322 10.7536 25.2322 10.7536C25.5096 10.7536 25.7549 10.7296 25.9682 10.6816C26.1869 10.6282 26.4109 10.5509 26.6402 10.4496V11.1536C26.4269 11.2496 26.2082 11.3216 25.9842 11.3696C25.7656 11.4176 25.5042 11.4416 25.2002 11.4416C24.7842 11.4416 24.4162 11.3589 24.0962 11.1936C23.7762 11.0282 23.5256 10.7829 23.3442 10.4576C23.1682 10.1269 23.0802 9.72157 23.0802 9.24157C23.0802 8.75624 23.1602 8.34557 23.3202 8.00957C23.4856 7.67357 23.7122 7.41757 24.0002 7.24157C24.2936 7.06024 24.6349 6.96957 25.0242 6.96957ZM25.0242 7.62557C24.7202 7.62557 24.4749 7.72424 24.2882 7.92157C24.1069 8.11891 24.0002 8.39891 23.9682 8.76157H26.0002C26.0002 8.53757 25.9656 8.34024 25.8962 8.16957C25.8269 7.99891 25.7202 7.86557 25.5762 7.76957C25.4322 7.67357 25.2482 7.62557 25.0242 7.62557ZM29.1411 11.4416C28.6238 11.4416 28.2051 11.2549 27.8851 10.8816C27.5704 10.5082 27.4131 9.95357 27.4131 9.21757C27.4131 8.47624 27.5731 7.91624 27.8931 7.53757C28.2131 7.15891 28.6344 6.96957 29.1571 6.96957C29.3758 6.96957 29.5651 6.99891 29.7251 7.05757C29.8904 7.11091 30.0318 7.18557 30.1491 7.28157C30.2718 7.37757 30.3758 7.48424 30.4611 7.60157H30.5091C30.4984 7.52691 30.4851 7.42024 30.4691 7.28157C30.4531 7.13757 30.4451 7.00957 30.4451 6.89757V5.28157H31.2931V11.3616H30.6291L30.4851 10.7856H30.4451C30.3651 10.9082 30.2638 11.0202 30.1411 11.1216C30.0238 11.2176 29.8824 11.2949 29.7171 11.3536C29.5518 11.4122 29.3598 11.4416 29.1411 11.4416ZM29.3411 10.7456C29.7571 10.7456 30.0504 10.6309 30.2211 10.4016C30.3918 10.1669 30.4771 9.81757 30.4771 9.35357V9.22557C30.4771 8.71891 30.3944 8.33224 30.2291 8.06557C30.0691 7.79891 29.7704 7.66557 29.3331 7.66557C28.9864 7.66557 28.7251 7.80691 28.5491 8.08957C28.3731 8.36691 28.2851 8.74824 28.2851 9.23357C28.2851 9.71891 28.3731 10.0922 28.5491 10.3536C28.7251 10.6149 28.9891 10.7456 29.3411 10.7456ZM35.9777 5.64957C36.463 5.64957 36.8684 5.69491 37.1937 5.78557C37.5244 5.87624 37.7724 6.02824 37.9377 6.24157C38.1084 6.44957 38.1937 6.72691 38.1937 7.07357C38.1937 7.29757 38.1537 7.49757 38.0737 7.67357C37.9937 7.84424 37.8764 7.98824 37.7217 8.10557C37.5724 8.21757 37.3857 8.29224 37.1617 8.32957V8.36957C37.391 8.40691 37.5964 8.47624 37.7777 8.57757C37.959 8.67357 38.103 8.81491 38.2097 9.00157C38.3164 9.18824 38.3697 9.43091 38.3697 9.72957C38.3697 10.0762 38.287 10.3722 38.1217 10.6176C37.9617 10.8576 37.7297 11.0416 37.4257 11.1696C37.127 11.2976 36.7697 11.3616 36.3537 11.3616H34.3057V5.64957H35.9777ZM36.1217 8.03357C36.5697 8.03357 36.8764 7.96157 37.0417 7.81757C37.2124 7.67357 37.2977 7.46024 37.2977 7.17757C37.2977 6.88957 37.1964 6.68424 36.9937 6.56157C36.791 6.43891 36.4684 6.37757 36.0257 6.37757H35.1697V8.03357H36.1217ZM35.1697 8.73757V10.6416H36.2177C36.6817 10.6416 37.0044 10.5509 37.1857 10.3696C37.367 10.1882 37.4577 9.94824 37.4577 9.64957C37.4577 9.46824 37.4177 9.30824 37.3377 9.16957C37.2577 9.03091 37.1217 8.92424 36.9297 8.84957C36.743 8.77491 36.487 8.73757 36.1617 8.73757H35.1697ZM38.5585 7.04957H39.4705L40.3665 9.49757C40.4145 9.62024 40.4571 9.74024 40.4945 9.85757C40.5318 9.97491 40.5638 10.0922 40.5905 10.2096C40.6225 10.3216 40.6465 10.4336 40.6625 10.5456H40.6945C40.7211 10.4069 40.7638 10.2442 40.8225 10.0576C40.8811 9.86557 40.9425 9.67624 41.0065 9.48957L41.8545 7.04957H42.7665L40.9185 11.9456C40.8171 12.2229 40.6918 12.4602 40.5425 12.6576C40.3931 12.8602 40.2145 13.0149 40.0065 13.1216C39.8038 13.2282 39.5638 13.2816 39.2865 13.2816C39.1531 13.2816 39.0385 13.2736 38.9425 13.2576C38.8465 13.2469 38.7638 13.2336 38.6945 13.2176V12.5456C38.7531 12.5562 38.8225 12.5669 38.9025 12.5776C38.9878 12.5882 39.0758 12.5936 39.1665 12.5936C39.3318 12.5936 39.4731 12.5616 39.5905 12.4976C39.7131 12.4336 39.8145 12.3429 39.8945 12.2256C39.9798 12.1082 40.0518 11.9749 40.1105 11.8256L40.2865 11.3616L38.5585 7.04957Z" fill="#292B33"/>
                    <path d="M15.2414 18.0579H19.0499C19.7017 18.0579 20.278 18.1868 20.7798 18.4437C21.2815 18.7007 21.6694 19.0614 21.9445 19.5248C22.2185 19.9883 22.3565 20.5021 22.3565 21.0683C22.3565 21.6346 22.2215 22.1555 21.9515 22.6058C21.6815 23.0562 21.2956 23.4078 20.7939 23.6607C20.2921 23.9136 19.7108 24.0405 19.0509 24.0405H17.0822V27.0641H15.2424V18.0579H15.2414ZM19.7833 22.232C19.9979 22.1162 20.1632 21.955 20.279 21.7494C20.3949 21.5439 20.4523 21.3122 20.4523 21.0542C20.4523 20.7963 20.3949 20.5525 20.279 20.347C20.1632 20.1414 19.9979 19.9802 19.7833 19.8644C19.5687 19.7485 19.3249 19.6911 19.0499 19.6911H17.0811V22.4053H19.0499C19.3239 22.4053 19.5687 22.3479 19.7833 22.232Z" fill="#5422C6"/>
                    <path d="M23.5721 20.214C23.9882 19.5067 24.5585 18.9495 25.2829 18.5415C26.0073 18.1344 26.8073 17.9309 27.6818 17.9309C28.5563 17.9309 29.3563 18.1344 30.0807 18.5415C30.8051 18.9485 31.3754 19.5067 31.7915 20.214C32.2076 20.9212 32.4152 21.7041 32.4152 22.5615C32.4152 23.4189 32.2066 24.2017 31.7915 24.909C31.3754 25.6163 30.8051 26.1745 30.0807 26.5815C29.3563 26.9885 28.5563 27.1931 27.6818 27.1931C26.8073 27.1931 26.0073 26.9896 25.2829 26.5815C24.5585 26.1745 23.9872 25.6163 23.5721 24.909C23.156 24.2017 22.9485 23.4189 22.9485 22.5615C22.9485 21.7041 23.156 20.9212 23.5721 20.214ZM25.2255 24.0546C25.4743 24.501 25.8128 24.8546 26.242 25.1156C26.6713 25.3775 27.1508 25.5075 27.6828 25.5075C28.2148 25.5075 28.6843 25.3765 29.1175 25.1156C29.5508 24.8536 29.8913 24.5 30.1402 24.0546C30.389 23.6083 30.5129 23.1116 30.5129 22.5625C30.5129 22.0134 30.389 21.5167 30.1402 21.0704C29.8913 20.624 29.5528 20.2704 29.1236 20.0084C28.6944 19.7465 28.2148 19.6165 27.6828 19.6165C27.1508 19.6165 26.6813 19.7475 26.2481 20.0084C25.8149 20.2704 25.4743 20.624 25.2255 21.0704C24.9766 21.5167 24.8527 22.0144 24.8527 22.5625C24.8527 23.1106 24.9766 23.6093 25.2255 24.0546Z" fill="#5422C6"/>
                    <path d="M35.7534 25.2695C36.0406 25.4972 36.4335 25.6101 36.9302 25.6101C37.2214 25.6101 37.4813 25.5627 37.709 25.468C37.9357 25.3733 38.112 25.2474 38.237 25.0882C38.3609 24.93 38.4234 24.7517 38.4234 24.5542C38.4234 24.3225 38.3438 24.1341 38.1856 23.988C38.0264 23.8419 37.8269 23.724 37.5871 23.6343C37.3473 23.5446 37.0118 23.4439 36.5836 23.3321C35.9579 23.1688 35.4411 23.0036 35.033 22.8364C34.626 22.6691 34.2764 22.4051 33.9842 22.0455C33.693 21.6848 33.5469 21.2011 33.5469 20.5916C33.5469 20.0939 33.693 19.6415 33.9842 19.2345C34.2754 18.8274 34.6744 18.508 35.1811 18.2763C35.6869 18.0446 36.2441 17.9287 36.8536 17.9287C37.4632 17.9287 38.0244 18.0365 38.513 18.2501C39.0017 18.4647 39.3946 18.7609 39.6898 19.1377C39.986 19.5156 40.1674 19.9478 40.2369 20.4374L38.3841 20.8102C38.3155 20.4153 38.1412 20.1009 37.8632 19.8642C37.5841 19.6284 37.2264 19.5105 36.7891 19.5105C36.5232 19.5105 36.2894 19.5538 36.0879 19.6395C35.8864 19.7251 35.7292 19.841 35.6184 19.9871C35.5066 20.1332 35.4512 20.3004 35.4512 20.4888C35.4512 20.7034 35.5257 20.8787 35.6768 21.0168C35.827 21.1538 36.0174 21.2636 36.2491 21.3452C36.4808 21.4268 36.8022 21.5236 37.2143 21.6344C37.8571 21.7976 38.3851 21.9669 38.7971 22.1422C39.2092 22.3185 39.5649 22.5946 39.8651 22.9724C40.1654 23.3502 40.3155 23.86 40.3155 24.5038C40.3155 25.0096 40.1654 25.467 39.8651 25.874C39.5649 26.2811 39.1528 26.6035 38.6299 26.8393C38.107 27.075 37.5236 27.1929 36.8798 27.1929C35.9106 27.1929 35.1086 26.9662 34.4739 26.5108C33.8391 26.0564 33.4613 25.4479 33.3414 24.6842L35.1942 24.3114C35.2799 24.7235 35.4663 25.0428 35.7534 25.2695Z" fill="#5422C6"/>
                    <path d="M41.576 20.4263H43.3129V29.6381H41.576V20.4263ZM42.8112 21.983C43.06 21.46 43.4097 21.048 43.86 20.7477C44.3104 20.4475 44.8313 20.2974 45.4227 20.2974C46.0141 20.2974 46.5551 20.4495 47.0438 20.7538C47.5324 21.058 47.9163 21.4742 48.1954 22.0021C48.4745 22.53 48.6135 23.1104 48.6135 23.7451C48.6135 24.3798 48.4745 24.9733 48.1954 25.5012C47.9163 26.0292 47.5324 26.4423 47.0438 26.7425C46.5551 27.0427 46.0151 27.1929 45.4227 27.1929C44.8303 27.1929 44.3104 27.0427 43.86 26.7425C43.4097 26.4423 43.06 26.0312 42.8112 25.5073C42.5623 24.9844 42.4384 24.397 42.4384 23.7451C42.4384 23.0932 42.5623 22.5059 42.8112 21.983ZM43.5447 24.6912C43.6988 24.9783 43.9094 25.204 44.1754 25.3662C44.4414 25.5294 44.7416 25.611 45.0761 25.611C45.4106 25.611 45.6957 25.5294 45.9577 25.3662C46.2196 25.203 46.4272 24.9783 46.5813 24.6912C46.7355 24.404 46.8131 24.0887 46.8131 23.7451C46.8131 23.4015 46.7355 23.0892 46.5813 22.8061C46.4272 22.523 46.2186 22.3003 45.9577 22.1371C45.6957 21.9739 45.3985 21.8923 45.063 21.8923C44.7275 21.8923 44.4414 21.9739 44.1754 22.1371C43.9094 22.3003 43.6998 22.523 43.5447 22.8061C43.3905 23.0892 43.3129 23.4026 43.3129 23.7451C43.3129 24.0877 43.3905 24.403 43.5447 24.6912Z" fill="#5422C6"/>
                    <path d="M51.0317 23.0378H55.1232L54.7242 23.591C54.7071 23.2484 54.6215 22.9391 54.4673 22.665C54.3132 22.391 54.1046 22.1764 53.8437 22.0222C53.5817 21.8681 53.2845 21.7905 52.949 21.7905C52.6135 21.7905 52.3102 21.8741 52.0352 22.0414C51.7601 22.2086 51.5465 22.4444 51.3924 22.7487C51.2382 23.0529 51.1606 23.3854 51.1606 23.7461C51.1606 24.1068 51.2402 24.4494 51.3984 24.7496C51.5566 25.0499 51.7823 25.2856 52.0734 25.4569C52.3646 25.6282 52.6951 25.7138 53.0638 25.7138C53.4326 25.7138 53.748 25.6302 54.0351 25.4629C54.3222 25.2957 54.5479 25.066 54.7101 24.7748L56.1378 25.4176C55.8295 25.9576 55.4043 26.3889 54.8643 26.7103C54.3243 27.0317 53.7066 27.1929 53.0114 27.1929C52.3163 27.1929 51.751 27.0427 51.21 26.7425C50.67 26.4423 50.2428 26.0282 49.9294 25.5012C49.6161 24.9733 49.4599 24.3889 49.4599 23.7451C49.4599 23.1013 49.6121 22.529 49.9163 22.0021C50.2206 21.4742 50.6387 21.0591 51.1707 20.7538C51.7027 20.4495 52.2941 20.2974 52.946 20.2974C53.6744 20.2974 54.3222 20.4817 54.8885 20.8505C55.4547 21.2192 55.8728 21.7149 56.1428 22.3366C56.4129 22.9582 56.4874 23.6343 56.3675 24.3627H51.0286V23.0378H51.0317Z" fill="#5422C6"/>
                    <path d="M60.2309 27.0651H58.8284L56.7962 20.4265H58.6611L60.5009 27.0651H60.2309L62.2378 20.4265H64L61.2082 29.6383H59.446L60.2309 27.0651Z" fill="#5422C6"/>
                    <path d="M11.9309 16.3616H1.23904C0.554619 16.3616 -0.000213623 16.9164 -0.000213623 17.6008V28.2927C-0.000213623 28.9771 0.554619 29.5319 1.23904 29.5319H11.9309C12.6153 29.5319 13.1701 28.9771 13.1701 28.2927V17.6008C13.1701 16.9164 12.6153 16.3616 11.9309 16.3616Z" fill="#5422C6"/>
                    <path d="M6.86736 25.8297C6.84419 25.8317 6.82202 25.8337 6.79885 25.8357L6.19836 17.9962C8.35245 17.8168 10.1831 19.4127 10.3725 21.5689C10.563 23.731 9.0285 25.6392 6.86635 25.8297H6.86736Z" fill="white"/>
                    <path d="M6.30109 20.0646C6.32426 20.0626 6.34642 20.0606 6.3696 20.0586L6.97008 27.8981C4.816 28.0775 2.98532 26.4816 2.79591 24.3255C2.60549 22.1633 4.13995 20.2551 6.30209 20.0646H6.30109Z" fill="white"/>
                    <path d="M6.39678 24.8093C6.3857 24.8093 6.37461 24.8114 6.36353 24.8124L6.07336 21.0291C7.11313 20.9425 7.99673 21.7132 8.08841 22.753C8.1801 23.7968 7.43957 24.7177 6.39678 24.8093Z" fill="#5422C6"/>
                </svg>`
              }
                  
              </div>
            </footer>
          </div>
        </main>
        <script src="http://ajax.googleapis.com/ajax/libs/jquery/1.11.2/jquery.min.js"></script>
      </body>
    </html>
  `;
};

export default PaymentSalesTemp;
