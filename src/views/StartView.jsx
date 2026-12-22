// VIEW: page layout only. The presenter passes in the finished parts,          
// so this file does not import or create other views.                          
export default function StartView({ header, headerStatus, location, status, cha\
rt, side }) {
  return (
    <section className="start-page">                                            
      <div className="settings-head">                                           
        {header}                                                                
        {headerStatus}                                                          
      </div>                                                                    
      {location}                                                                
      {status}                                                                  
      <div className="col">{chart}</div>                                        
      <div className="col">{side}</div>                                         
    </section>
  );
}

