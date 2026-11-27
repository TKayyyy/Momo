import json
import pytest


def test_resume_restores_optimizer_and_rng_for_the_same_next_update(tmp_path):
    torch=pytest.importorskip("torch")
    from training.resume_state import save_snapshot,load_snapshot,capture_rng,restore_rng
    torch.manual_seed(7)
    model=torch.nn.Sequential(torch.nn.Linear(3,4),torch.nn.Dropout(.2),torch.nn.Linear(4,2))
    optimizer=torch.optim.AdamW(model.parameters(),lr=.01)
    inputs=torch.tensor([[1.,2.,3.],[3.,1.,2.]])
    labels=torch.tensor([0,1])
    def step(module,opt):
        opt.zero_grad(set_to_none=True)
        torch.nn.functional.cross_entropy(module(inputs),labels).backward()
        opt.step()
    step(model,optimizer)
    save_snapshot(tmp_path,{"updates":1,"epoch":1,"position":2,"model":model.state_dict(),
                           "optimizer":optimizer.state_dict(),"rng":capture_rng()},"spec")
    step(model,optimizer)
    expected={key:value.clone() for key,value in model.state_dict().items()}
    state,metadata=load_snapshot(tmp_path,"spec")
    assert metadata["updates"]==1
    restored=torch.nn.Sequential(torch.nn.Linear(3,4),torch.nn.Dropout(.2),torch.nn.Linear(4,2))
    restored.load_state_dict(state["model"])
    other=torch.optim.AdamW(restored.parameters(),lr=.01)
    other.load_state_dict(state["optimizer"])
    restore_rng(state["rng"])
    step(restored,other)
    assert all(torch.equal(value,restored.state_dict()[key]) for key,value in expected.items())


def test_corrupt_latest_snapshot_falls_back_and_wrong_run_is_rejected(tmp_path):
    torch=pytest.importorskip("torch")
    from training.resume_state import save_snapshot,load_snapshot
    for index in [1,2,3]:
        save_snapshot(tmp_path,{"updates":index,"epoch":1,"position":index,"value":torch.tensor([index])},"spec")
    assert len(list((tmp_path/"resume").glob("*.pt")))==2
    latest=sorted((tmp_path/"resume").glob("*.json"))[-1]
    metadata=json.loads(latest.read_text(encoding="utf-8"))
    (latest.parent/metadata["file"]).write_bytes(b"power loss truncation")
    state,_=load_snapshot(tmp_path,"spec")
    assert state["updates"]==2
    assert load_snapshot(tmp_path,"different-spec")== (None,None)
