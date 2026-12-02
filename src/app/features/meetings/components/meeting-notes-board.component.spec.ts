import { TestBed } from '@angular/core/testing';
import { MeetingNotesBoardComponent } from './meeting-notes-board.component';

describe('Participant meeting notes',()=>{
  function create(readOnly=false) {
    const fixture=TestBed.createComponent(MeetingNotesBoardComponent);
    fixture.componentRef.setInput('meetingId','meeting-1');
    fixture.componentRef.setInput('authorId','manager-1');
    fixture.componentRef.setInput('authorName','Sam Rivera');
    fixture.componentRef.setInput('participantRole','Gerente');
    fixture.componentRef.setInput('content','Notas salvas');
    fixture.componentRef.setInput('readOnly',readOnly);
    fixture.detectChanges();
    return fixture;
  }
  it('identifies the author and saves only the editable draft',()=>{
    const fixture=create();
    expect(fixture.nativeElement.textContent).toContain('Notas de Sam Rivera');
    const save=spyOn(fixture.componentInstance.save,'emit');
    const textarea:HTMLTextAreaElement=fixture.nativeElement.querySelector('textarea');
    textarea.value='Meu rascunho';textarea.dispatchEvent(new Event('input'));fixture.detectChanges();
    fixture.nativeElement.querySelector('button').click();
    expect(save).toHaveBeenCalledOnceWith('Meu rascunho');
  });
  it('keeps the other participant read only and updates their saved content',()=>{
    const fixture=create(true);
    expect(fixture.nativeElement.querySelector('textarea').readOnly).toBeTrue();
    expect(fixture.nativeElement.querySelector('button')).toBeNull();
    fixture.componentRef.setInput('content','Novas notas do outro participante');fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('textarea').value).toBe('Novas notas do outro participante');
  });
  it('preserves unsaved own notes during a refresh and clears them when opening a different meeting',()=>{
    const fixture=create();
    fixture.componentInstance.draft.set('Rascunho não salvo');
    fixture.componentRef.setInput('updatedAt','2026-12-02T12:00:00Z');fixture.detectChanges();
    expect(fixture.componentInstance.draft()).toBe('Rascunho não salvo');
    fixture.componentRef.setInput('meetingId','meeting-2');fixture.componentRef.setInput('content','');fixture.detectChanges();
    expect(fixture.componentInstance.draft()).toBe('');
  });
  it('locks a completed meeting to its saved content',()=>{
    const fixture=create();fixture.componentInstance.draft.set('Rascunho');
    fixture.componentRef.setInput('content','Notas concluídas');fixture.componentRef.setInput('readOnly',true);fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('textarea').readOnly).toBeTrue();
    expect(fixture.nativeElement.querySelector('textarea').value).toBe('Notas concluídas');
    expect(fixture.nativeElement.querySelector('button')).toBeNull();
  });
});
