import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { PaymentData, FormType } from '@/types';
import { parseAmountValue } from '@/utils/ipsGenerator';
import { qrLogoProps } from '@/utils/qrLogo';

interface PaymentSlipProps {
  data: PaymentData;
  qrString: string | null;
  formType?: FormType;
  /** Optional logo (data URL) drawn in the center of the QR code. */
  logo?: string | null;
}

const PaymentSlip: React.FC<PaymentSlipProps> = ({ data, qrString, formType = 'uplata', logo }) => {
  const formatAccountDisplay = (account: string) => {
    if (!account) return '';
    const cleaned = account.replace(/[^0-9]/g, '');
    if (cleaned.length <= 3) return cleaned;
    if (cleaned.length <= 16) return `${cleaned.slice(0, 3)}-${cleaned.slice(3)}`;
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 16)}-${cleaned.slice(16)}`;
  };

  const formatAmountDisplay = (amount: string) => {
    if (!amount) return '';
    const num = parseAmountValue(amount);
    if (num === null) return '';
    return '= ' + num.toLocaleString('sr-RS', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  const isPrenos = formType === 'prenos';
  const slipQRCode = qrString ? (
    <div className="slip-qr" data-payment-slip-qr="true">
      <QRCodeSVG value={qrString} size={104} {...qrLogoProps(logo, 104)} includeMargin={true} />
      <span>NBS IPS QR kod</span>
    </div>
  ) : null;

  return (
    <div id="payment-slip" style={{ width: '100%', display: 'flex', justifyContent: 'center', overflow: 'visible' }}>
      <style>{`
        #payment-slip-wrapper {
          transform-origin: top center;
          width: 680px;
          transition: transform 0.2s ease;
          font-family: Arial, sans-serif;
        }
        @media (max-width: 1400px) { #payment-slip-wrapper { transform: scale(0.95); } }
        @media (max-width: 1280px) { #payment-slip-wrapper { transform: scale(0.90); } }
        @media (max-width: 1150px) { #payment-slip-wrapper { transform: scale(0.85); } }
        @media (max-width: 1024px) { #payment-slip-wrapper { transform: scale(0.80); } }
        @media (max-width: 900px) { #payment-slip-wrapper { transform: scale(0.75); } }
        @media (max-width: 800px) { #payment-slip-wrapper { transform: scale(0.70); } }
        @media (max-width: 768px) { #payment-slip-wrapper { transform: scale(0.95); } }
        @media (max-width: 700px) { #payment-slip-wrapper { transform: scale(0.88); } }
        @media (max-width: 650px) { #payment-slip-wrapper { transform: scale(0.82); } }
        @media (max-width: 600px) { #payment-slip-wrapper { transform: scale(0.76); } }
        @media (max-width: 550px) { #payment-slip-wrapper { transform: scale(0.70); } }
        @media (max-width: 500px) { #payment-slip-wrapper { transform: scale(0.64); } }
        @media (max-width: 450px) { #payment-slip-wrapper { transform: scale(0.58); } }
        @media (max-width: 420px) { #payment-slip-wrapper { transform: scale(0.54); } }
        @media (max-width: 390px) { #payment-slip-wrapper { transform: scale(0.50); } }
        @media (max-width: 360px) { #payment-slip-wrapper { transform: scale(0.46); } }
        #payment-slip-wrapper input,
        #payment-slip-wrapper textarea { font-size: 12px; }
        #payment-slip-wrapper input {
          height: 24px;
          border: 2px solid #000;
          line-height: 20px;
        }
        #payment-slip-wrapper textarea {
          border: 1px solid #000;
          line-height: 1.25;
        }
        .container {
          margin-top: 20px;
          width: 680px;
          border: 1px solid #000;
          padding: 20px;
          box-sizing: border-box;
        }
        .columns {
          display: flex;
          justify-content: space-between;
        }
        .left, .right { flex: 1; }
        .left {
          padding-right: 20px;
          position: relative;
          display: flex;
          flex-direction: column;
        }
        .left::before {
          content: '';
          position: absolute;
          right: 0;
          top: 0;
          height: 80%;
          width: 1px;
          background-color: #000;
        }
        .right {
          padding-left: 20px;
          position: relative;
          display: flex;
          flex-direction: column;
        }
        .form-group { margin-bottom: 2px; }
        .form-group label {
          display: block;
          margin-bottom: 6px;
          font-size: 10px;
          line-height: 1.1;
        }
        .form-group input,
        .form-group textarea {
          width: 100%;
          box-sizing: border-box;
        }
        .form-group input { padding: 2px; }
        .form-group textarea {
          padding: 2px;
          resize: none;
        }
        .form-group small { display: block; margin-top: 5px; }
        .right .form-group { margin-bottom: 8px; }
        .title {
          text-align: right;
          font-weight: bold;
          margin-bottom: 4px;
          font-size: 14px;
        }
        .sifra-iznos {
          display: flex;
          flex-direction: row;
          gap: 10px;
          align-items: end;
        }
        .potpis-datum {
          margin-bottom: auto;
          display: flex;
          justify-content: space-between;
          margin-top: 30px;
        }
        .prenos-left-footer {
          min-height: 112px;
          margin-top: auto;
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 12px;
        }
        .prenos-left-footer .pp {
          width: 52%;
          margin-top: 0;
        }
        .slip-qr {
          display: flex;
          flex-direction: column;
          align-items: center;
          flex: 0 0 auto;
          line-height: 1;
        }
        .slip-qr svg {
          display: block;
          background: #fff;
        }
        .slip-qr span {
          margin-top: 1px;
          font-size: 8px;
          white-space: nowrap;
        }
        .ips .slip-qr {
          margin-left: auto;
          transform: translateX(5mm);
        }
        .pp, .mdp, .dv, .di, .hitno {
          font-size: 10px;
          border-top: 1px solid #000;
          padding-top: 2px;
          width: 45%;
          text-align: center;
          margin-top: 16px;
        }
        .mdp {
          margin-top: 2px;
          margin-left: auto;
        }
        .dv {
          margin-top: auto;
          flex: 4;
        }
        .sifra-placanja { flex: 1; }
        .valuta { flex: 1; }
        .iznos { flex: 3; }
        .model-poziv, .dv-ips {
          display: flex;
          flex-direction: row;
          gap: 10px;
          align-items: end;
        }
        .broj-modela { flex: 1; }
        .poziv { flex: 4; }
        .ips { flex: 4; text-align: right; }
        .prenos-footer {
          display: flex;
          gap: 10px;
          align-items: end;
          margin-top: auto;
        }
        .prenos-footer > div {
          font-size: 10px;
          border-top: 1px solid #000;
          padding-top: 2px;
          text-align: center;
          margin-top: 16px;
        }
      `}</style>

      <div id="payment-slip-wrapper">
        <div className="container">
          <div className="title">{isPrenos ? 'НАЛОГ ЗА ПРЕНОС' : 'НАЛОГ ЗА УПЛАТУ'}</div>
          <div className="columns">
            <div className="left">
              <div className="form-group">
                <label htmlFor="uplatilac">платилац</label>
                <textarea
                  id="uplatilac"
                  name="uplatilac"
                  rows={3}
                  disabled
                  value={[data.payerName, data.payerAddress, data.payerCity].filter(Boolean).join('\n')}
                  readOnly
                />
              </div>
              <div className="form-group">
                <label htmlFor="svrha">сврха плаћања</label>
                <textarea
                  id="svrha"
                  name="svrha"
                  rows={3}
                  disabled
                  value={data.purpose}
                  readOnly
                />
              </div>
              <div className="form-group">
                <label htmlFor="primalac">прималац</label>
                <textarea
                  id="primalac"
                  name="primalac"
                  rows={3}
                  disabled
                  value={[data.receiverName, data.receiverAddress, data.receiverCity].filter(Boolean).join('\n')}
                  readOnly
                />
              </div>
              {isPrenos ? (
                <div className="prenos-left-footer">
                  <div className="pp">
                    печат и потпис платиоца/примаоца
                  </div>
                  {slipQRCode}
                </div>
              ) : (
                <>
                  <div className="pp">
                    печат и потпис уплатиоца
                  </div>
                  <div className="mdp">
                    место и датум пријема
                  </div>
                </>
              )}
            </div>
            <div className="right">
              <div className="sifra-iznos">
                <div className="form-group sifra-placanja">
                  <label htmlFor="sifra">шифра<br/>плаћања</label>
                  <input
                    type="text"
                    id="sifra"
                    name="sifra"
                    value={data.paymentCode}
                    disabled
                    readOnly
                  />
                </div>
                <div className="form-group valuta">
                  <label htmlFor="valuta">валута</label>
                  <input
                    type="text"
                    id="valuta"
                    name="valuta"
                    value={data.currency}
                    disabled
                    readOnly
                  />
                </div>
                <div className="form-group iznos">
                  <label htmlFor="iznos">износ</label>
                  <input
                    type="text"
                    id="iznos"
                    name="iznos"
                    value={formatAmountDisplay(data.amount)}
                    disabled
                    readOnly
                  />
                </div>
              </div>

              {isPrenos ? (
                <>
                  <div className="form-group">
                    <label htmlFor="racun-platioca">рачун платиоца</label>
                    <input
                      type="text"
                      id="racun-platioca"
                      name="racun-platioca"
                      value={formatAccountDisplay(data.payerAccount)}
                      disabled
                      readOnly
                    />
                  </div>
                  <div className="model-poziv">
                    <div className="form-group broj-modela">
                      <label htmlFor="debit-model">модел</label>
                      <input
                        type="text"
                        id="debit-model"
                        name="debit-model"
                        value={data.debitModel}
                        disabled
                        readOnly
                      />
                    </div>
                    <div className="form-group poziv">
                      <label htmlFor="debit-poziv">позив на број (задужење)</label>
                      <input
                        type="text"
                        id="debit-poziv"
                        name="debit-poziv"
                        value={data.debitReference}
                        disabled
                        readOnly
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label htmlFor="racun-primaoca">рачун примаоца</label>
                    <input
                      type="text"
                      id="racun-primaoca"
                      name="racun-primaoca"
                      value={formatAccountDisplay(data.receiverAccount)}
                      disabled
                      readOnly
                    />
                  </div>
                  <div className="model-poziv">
                    <div className="form-group broj-modela">
                      <label htmlFor="credit-model">модел</label>
                      <input
                        type="text"
                        id="credit-model"
                        name="credit-model"
                        value={data.model}
                        disabled
                        readOnly
                      />
                    </div>
                    <div className="form-group poziv">
                      <label htmlFor="credit-poziv">позив на број (одобрење)</label>
                      <input
                        type="text"
                        id="credit-poziv"
                        name="credit-poziv"
                        value={data.reference}
                        disabled
                        readOnly
                      />
                    </div>
                  </div>
                  <div className="prenos-footer">
                    <div style={{ flex: 3 }}>место и датум пријема</div>
                    <div style={{ flex: 3 }}>датум извршења</div>
                    <div style={{ flex: 1 }}>хитно</div>
                  </div>
                </>
              ) : (
                <>
                  <div className="form-group">
                    <label htmlFor="racun">рачун примаоца</label>
                    <input
                      type="text"
                      id="racun"
                      name="racun"
                      value={formatAccountDisplay(data.receiverAccount)}
                      disabled
                      readOnly
                    />
                  </div>
                  <div className="model-poziv">
                    <div className="form-group broj-modela">
                      <label htmlFor="broj-modela">модел</label>
                      <input
                        type="text"
                        id="broj-modela"
                        name="broj-modela"
                        value={data.model}
                        disabled
                        readOnly
                      />
                    </div>
                    <div className="form-group poziv">
                      <label htmlFor="poziv-na-broj">позив на број (одобрење)</label>
                      <input
                        type="text"
                        id="poziv-na-broj"
                        name="poziv-na-broj"
                        value={data.reference}
                        disabled
                        readOnly
                      />
                    </div>
                  </div>
                  <div className="dv-ips">
                    <div className="dv">
                      датум валуте
                    </div>
                    <div className="ips">
                      {slipQRCode}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentSlip;
