// VIEW: small orange pill in the page header while data is being fetched.      
export default function LoadingStatusView({ text }) {
  return (
    <p className="loading-status" role="status">                                
      <span className="loading-dot" aria-hidden="true" />                       
      {text}                                                                    
    </p>
  );
}

