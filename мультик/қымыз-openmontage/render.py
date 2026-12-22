import json,subprocess,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[2]))
from tools.video.video_compose import VideoCompose
P=Path(__file__).resolve().parent
b=subprocess.run("find /opt/pw-browsers -type f -name chrome-headless-shell | head -1",shell=True,capture_output=True,text=True).stdout.strip()
ed=dict(version="1.0",cuts=[],render_runtime="remotion",composition_mode="atelier",metadata=dict(proposal_render_runtime="remotion"),
 bespoke=dict(entry=str(P/"index.tsx"),composition_id="Qymyz",public_dir=str(P/"public"),art_direction=str(P/"art-direction.md"),crf=18,concurrency=4))
r=VideoCompose().execute(dict(operation="render",edit_decisions=ed,output_path=str(P/"renders/final.mp4"),remotion_browser_executable=b))
print(r.success,r.error); fr=(r.data or {}).get('final_review',{}); print(fr.get('status'),json.dumps(fr.get('issues_found'),ensure_ascii=False,indent=1))
